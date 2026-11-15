import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../database/database_helper.dart';
import '../models/child.dart';
import '../models/health_record.dart';
import '../models/sync_record.dart';
import 'connectivity_service.dart';

class SyncService extends ChangeNotifier {
  final DatabaseHelper _db = DatabaseHelper();
  final ConnectivityService _connectivity = ConnectivityService();

  bool _isSyncing = false;
  int _pendingCount = 0;
  String? _lastSyncError;
  DateTime? _lastSyncTime;

  bool get isSyncing => _isSyncing;
  int get pendingCount => _pendingCount;
  String? get lastSyncError => _lastSyncError;
  DateTime? get lastSyncTime => _lastSyncTime;

  SyncService() {
    _init();
  }

  Future<void> _init() async {
    await _connectivity.initialize();
    _loadPendingCount();
    _connectivity.connectionStream.listen((isConnected) {
      if (isConnected) {
        syncPendingData();
      }
    });
  }

  Future<void> _loadPendingCount() async {
    _pendingCount = await _db.getPendingCount();
    notifyListeners();
  }

  // ── Public: mark something for sync ──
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

  // ── Main sync logic ──
  Future<void> syncPendingData() async {
    if (_isSyncing) return;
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

      for (final item in items) {
        try {
          await _syncItem(item);
          await _db.markSyncItemSynced(item.id!);
        } catch (e) {
          await _db.markSyncItemError(item.id!, e.toString());
        }
      }

      // Also mark local-only unsynced children/records for sync
      await _syncUnsyncedChildren();
      await _syncUnsyncedRecords();

      _lastSyncTime = DateTime.now();
    } catch (e) {
      _lastSyncError = e.toString();
    } finally {
      _isSyncing = false;
      await _loadPendingCount();
      notifyListeners();
    }
  }

  Future<void> _syncItem(SyncRecord item) async {
    final data = jsonDecode(item.payload) as Map<String, dynamic>;

    // Example: POST to your API endpoint
    // Replace with your actual backend URL
    final response = await http.post(
      Uri.parse('https://api.caretrack.example.com/sync/${item.tableName}'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'action': item.action,
        'record_id': item.recordId,
        'data': data,
      }),
      timeout: const Duration(seconds: 15),
    );

    if (response.statusCode >= 400) {
      throw Exception('Server returned ${response.statusCode}');
    }

    // Parse server response for assigned server IDs
    final responseBody = jsonDecode(response.body) as Map<String, dynamic>;
    final serverId = responseBody['server_id'];
    if (serverId != null && item.tableName == 'children') {
      await _db.markChildSynced(int.tryParse(item.recordId) ?? 0, serverId);
    }
  }

  Future<void> _syncUnsyncedChildren() async {
    final children = await _db.getChildren(syncedOnly: false);
    final unsynced = children.where((c) => !c.isSynced).toList();

    for (final child in unsynced) {
      try {
        final response = await http.post(
          Uri.parse('https://api.caretrack.example.com/sync/children'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode(child.toMap()..remove('id')),
          timeout: const Duration(seconds: 15),
        );
        if (response.statusCode < 400) {
          final body = jsonDecode(response.body) as Map<String, dynamic>;
          await _db.markChildSynced(child.id!, body['server_id']);
        }
      } catch (_) {
        // Will be retried on next sync
      }
    }
  }

  Future<void> _syncUnsyncedRecords() async {
    final records = await _db.getHealthRecords(syncedOnly: false);
    final unsynced = records.where((r) => !r.isSynced).toList();

    for (final record in unsynced) {
      try {
        final response = await http.post(
          Uri.parse('https://api.caretrack.example.com/sync/health_records'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode(record.toMap()..remove('id')),
          timeout: const Duration(seconds: 15),
        );
        if (response.statusCode < 400) {
          final body = jsonDecode(response.body) as Map<String, dynamic>;
          await _db.markRecordSynced(record.id!, body['server_id']);
        }
      } catch (_) {
        // Will be retried on next sync
      }
    }
  }

  /// Call this when saving a new child/record offline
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

    // Try sync immediately if online
    final connected = await _connectivity.checkConnection();
    if (connected) {
      syncPendingData();
    }
  }
}
