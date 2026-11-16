import 'dart:convert';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_storage/firebase_storage.dart';
import '../database/database_helper.dart';
import '../models/child.dart';
import '../models/health_record.dart';
import '../models/sync_record.dart';
import 'connectivity_service.dart';

class SyncService extends ChangeNotifier {
  final DatabaseHelper _db = DatabaseHelper();
  final ConnectivityService _connectivity = ConnectivityService();
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseStorage _storage = FirebaseStorage.instance;

  bool _isSyncing = false;
  int _pendingCount = 0;
  String? _lastSyncError;
  DateTime? _lastSyncTime;
  bool _isAuthenticated = false;

  bool get isConnected => _connectivity.isConnected;
  bool get isSyncing => _isSyncing;
  int get pendingCount => _pendingCount;
  String? get lastSyncError => _lastSyncError;
  DateTime? get lastSyncTime => _lastSyncTime;
  bool get isAuthenticated => _isAuthenticated;

  SyncService() {
    _init();
  }

  Future<void> _init() async {
    await _connectivity.initialize();
    _loadPendingCount();

    _connectivity.connectionStream.listen((isConnected) {
      if (isConnected && _isAuthenticated) {
        syncPendingData();
      }
    });

    // Listen to auth state
    _auth.authStateChanges().listen((user) {
      _isAuthenticated = user != null;
      if (user != null) {
        syncPendingData();
      }
      notifyListeners();
    });
  }

  Future<void> _loadPendingCount() async {
    _pendingCount = await _db.getPendingCount();
    notifyListeners();
  }

  // ── Auth ──
  Future<void> signInAnonymously() async {
    try {
      await _auth.signInAnonymously();
    } catch (e) {
      _lastSyncError = 'Auth failed: $e';
      notifyListeners();
    }
  }

  Future<void> signOut() async {
    await _auth.signOut();
    _isAuthenticated = false;
    notifyListeners();
  }

  // ── Queue for sync ──
  Future<void> queueInsert(String table, String localId, Map<String, dynamic> data) async {
    final record = SyncRecord(
      tableName: table,
      recordId: localId,
      action: 'insert',
      payload: jsonEncode(data),
      status: 'pending',
      createdAt: DateTime.now(),
    );
    await _db.addToSyncQueue(record);
    await _loadPendingCount();
  }

  Future<void> queueUpdate(String table, String recordId, Map<String, dynamic> data) async {
    final record = SyncRecord(
      tableName: table,
      recordId: recordId,
      action: 'update',
      payload: jsonEncode(data),
      status: 'pending',
      createdAt: DateTime.now(),
    );
    await _db.addToSyncQueue(record);
    await _loadPendingCount();
  }

  // ── Main sync ──
  Future<void> syncPendingData() async {
    if (_isSyncing) return;
    if (!_isAuthenticated) {
      _lastSyncError = 'Not authenticated';
      notifyListeners();
      return;
    }
    final connected = await _connectivity.checkConnection();
    if (!connected) {
      _lastSyncError = 'No internet connection';
      notifyListeners();
      return;
    }

    _isSyncing = true;
    _lastSyncError = null;
    notifyListeners();

    try {
      final items = await _db.getPendingSyncItems();
      final uid = _auth.currentUser!.uid;

      for (final item in items) {
        try {
          await _syncItem(item, uid);
          await _db.markSyncItemSynced(item.id!);
        } catch (e) {
          await _db.markSyncItemError(item.id!, e.toString());
        }
      }

      await _syncUnsyncedChildren(uid);
      await _syncUnsyncedRecords(uid);

      _lastSyncTime = DateTime.now();
    } catch (e) {
      _lastSyncError = e.toString();
    } finally {
      _isSyncing = false;
      await _loadPendingCount();
      notifyListeners();
    }
  }

  Future<void> _syncItem(SyncRecord item, String uid) async {
    final data = jsonDecode(item.payload) as Map<String, dynamic>;

    final docRef = _firestore.collection('users').doc(uid).collection(item.tableName).doc(item.recordId);

    if (item.action == 'delete') {
      await docRef.delete();
      return;
    }

    await docRef.set({
      ...data,
      'synced_at': FieldValue.serverTimestamp(),
      'local_id': item.recordId,
      'synced': true,
    }, SetOptions(merge: true));

    if (item.tableName == 'children') {
      await _db.markChildSynced(int.tryParse(item.recordId) ?? 0, item.recordId);
    }
  }

  Future<void> _syncUnsyncedChildren(String uid) async {
    final children = await _db.getChildren(syncedOnly: false);
    final unsynced = children.where((c) => !c.isSynced).toList();

    for (final child in unsynced) {
      try {
        final data = child.toMap()..remove('id');
        final docRef = _firestore.collection('users').doc(uid).collection('children').doc(child.localId);
        await docRef.set({...data, 'synced_at': FieldValue.serverTimestamp(), 'synced': true}, SetOptions(merge: true));
        await _db.markChildSynced(child.id!, child.localId!);
      } catch (_) {
        // retry on next sync
      }
    }
  }

  Future<void> _syncUnsyncedRecords(String uid) async {
    final records = await _db.getHealthRecords(syncedOnly: false);
    final unsynced = records.where((r) => !r.isSynced).toList();

    for (final record in unsynced) {
      try {
        final data = record.toMap()..remove('id');
        final docRef = _firestore.collection('users').doc(uid).collection('health_records').doc(record.childLocalId + '_${record.createdAt.millisecondsSinceEpoch}');
        await docRef.set({...data, 'synced_at': FieldValue.serverTimestamp(), 'synced': true}, SetOptions(merge: true));
        await _db.markRecordSynced(record.id!, record.childLocalId);
      } catch (_) {
        // retry on next sync
      }
    }
  }

  /// Upload image to Firebase Storage
  Future<String?> uploadImage(File imageFile, String path) async {
    if (!_isAuthenticated) return null;
    try {
      final ref = _storage.ref().child(path);
      await ref.putFile(imageFile);
      return await ref.getDownloadURL();
    } catch (e) {
      _lastSyncError = 'Image upload failed: $e';
      notifyListeners();
      return null;
    }
  }

  /// Mark a local record for sync (called after saving offline)
  Future<void> markForSync({
    required String table,
    required String recordId,
    required Map<String, dynamic> data,
    bool isUpdate = false,
  }) async {
    if (isUpdate) {
      await queueUpdate(table, recordId, data);
    } else {
      await queueInsert(table, recordId, data);
    }

    final connected = await _connectivity.checkConnection();
    if (connected && _isAuthenticated) {
      syncPendingData();
    }
  }
}
