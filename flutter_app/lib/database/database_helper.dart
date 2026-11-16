import 'package:path/path.dart';
import 'package:path_provider/path_provider.dart';
import 'package:sqflite/sqflite.dart';
import '../models/child.dart';
import '../models/health_record.dart';
import '../models/sync_record.dart';

class DatabaseHelper {
  DatabaseHelper({Database? database}) : _override = database;

  final Database? _override;
  static Database? _db;

  Future<Database> get db async {
    if (_override != null) return _override!;
    _db ??= await _initDb();
    return _db!;
  }

  Future<Database> _initDb() async {
    final dir = await getApplicationDocumentsDirectory();
    final path = join(dir.path, 'caretrack_prototype.db');
    return await openDatabase(
      path,
      version: 1,
      onCreate: createSchema,
    );
  }

  static Future<void> createSchema(Database db, int version) async {
        await db.execute('''
          CREATE TABLE children (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            age TEXT NOT NULL,
            gender TEXT NOT NULL,
            health_center TEXT NOT NULL,
            local_id TEXT UNIQUE NOT NULL,
            server_id TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            is_synced INTEGER DEFAULT 0
          )
        ''');
        await db.execute('''
          CREATE TABLE health_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            child_local_id TEXT NOT NULL,
            child_server_id TEXT,
            record_type TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            record_date TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            is_synced INTEGER DEFAULT 0,
            created_at TEXT NOT NULL,
            FOREIGN KEY (child_local_id) REFERENCES children (local_id)
          )
        ''');
        await db.execute('''
          CREATE TABLE sync_queue (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            table_name TEXT NOT NULL,
            record_id TEXT NOT NULL,
            action TEXT NOT NULL,
            payload TEXT NOT NULL,
            status TEXT DEFAULT 'pending',
            error_message TEXT,
            created_at TEXT NOT NULL,
            synced_at TEXT
          )
        ''');
  }

  /// Both local rows succeed or neither does; there is no partial care record.
  Future<void> saveChildAndRecord(Child child, HealthRecord record) async {
    final database = await db;
    await database.transaction((txn) async {
      await txn.insert('children', child.toMap());
      await txn.insert('health_records', record.toMap());
    });
  }

  // ── Children ──
  Future<int> insertChild(Child child) async {
    final database = await db;
    return await database.insert('children', child.toMap());
  }

  Future<List<Child>> getChildren({bool syncedOnly = false}) async {
    final database = await db;
    final maps = syncedOnly
        ? await database.query('children', where: 'is_synced = ?', whereArgs: [1])
        : await database.query('children', orderBy: 'created_at DESC');
    return maps.map((m) => Child.fromMap(m)).toList();
  }

  Future<int> updateChild(Child child) async {
    final database = await db;
    return await database.update(
      'children',
      child.toMap(),
      where: 'id = ?',
      whereArgs: [child.id],
    );
  }

  Future<int> markChildSynced(int id, String serverId) async {
    final database = await db;
    return await database.update(
      'children',
      {'is_synced': 1, 'server_id': serverId},
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  Future<int> deleteChild(int id) async {
    final database = await db;
    return await database.delete('children', where: 'id = ?', whereArgs: [id]);
  }

  // ── Health Records ──
  Future<int> insertHealthRecord(HealthRecord record) async {
    final database = await db;
    return await database.insert('health_records', record.toMap());
  }

  Future<List<HealthRecord>> getHealthRecords({
    String? childLocalId,
    bool syncedOnly = false,
  }) async {
    final database = await db;
    if (childLocalId != null && syncedOnly) {
      final maps = await database.query(
        'health_records',
        where: 'child_local_id = ? AND is_synced = ?',
        whereArgs: [childLocalId, 1],
        orderBy: 'created_at DESC',
      );
      return maps.map((m) => HealthRecord.fromMap(m)).toList();
    }
    if (childLocalId != null) {
      final maps = await database.query(
        'health_records',
        where: 'child_local_id = ?',
        whereArgs: [childLocalId],
        orderBy: 'created_at DESC',
      );
      return maps.map((m) => HealthRecord.fromMap(m)).toList();
    }
    if (syncedOnly) {
      final maps = await database.query(
        'health_records',
        where: 'is_synced = ?',
        whereArgs: [1],
        orderBy: 'created_at DESC',
      );
      return maps.map((m) => HealthRecord.fromMap(m)).toList();
    }
    final maps = await database.query(
      'health_records',
      orderBy: 'created_at DESC',
    );
    return maps.map((m) => HealthRecord.fromMap(m)).toList();
  }

  Future<int> markRecordSynced(int id, String? serverId) async {
    final database = await db;
    return await database.update(
      'health_records',
      {'is_synced': 1, 'child_server_id': serverId},
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  // ── Sync Queue ──
  Future<int> addToSyncQueue(SyncRecord record) async {
    final database = await db;
    return await database.insert('sync_queue', record.toMap());
  }

  Future<List<SyncRecord>> getPendingSyncItems() async {
    final database = await db;
    final maps = await database.query(
      'sync_queue',
      where: 'status = ?',
      whereArgs: ['pending'],
      orderBy: 'created_at ASC',
    );
    return maps.map((m) => SyncRecord.fromMap(m)).toList();
  }

  Future<int> markSyncItemSynced(int id) async {
    final database = await db;
    return await database.update(
      'sync_queue',
      {'status': 'synced', 'synced_at': DateTime.now().toIso8601String()},
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  Future<int> markSyncItemError(int id, String error) async {
    final database = await db;
    return await database.update(
      'sync_queue',
      {'status': 'error', 'error_message': error},
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  Future<int> getPendingCount() async {
    final database = await db;
    final result = await database.rawQuery(
      'SELECT COUNT(*) as count FROM sync_queue WHERE status = ?',
      ['pending'],
    );
    return Sqflite.firstIntValue(result) ?? 0;
  }

  Future<int> getUnsyncedChildrenCount() async {
    final database = await db;
    final result = await database.rawQuery(
      'SELECT COUNT(*) as count FROM children WHERE is_synced = ?',
      [0],
    );
    return Sqflite.firstIntValue(result) ?? 0;
  }

  Future<int> getUnsyncedRecordsCount() async {
    final database = await db;
    final result = await database.rawQuery(
      'SELECT COUNT(*) as count FROM health_records WHERE is_synced = ?',
      [0],
    );
    return Sqflite.firstIntValue(result) ?? 0;
  }

  Future close() async {
    final database = await db;
    await database.close();
    _db = null;
  }
}
