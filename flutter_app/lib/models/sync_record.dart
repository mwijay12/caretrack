class SyncRecord {
  final int? id;
  final String tableName;
  final String recordId;
  final String action; // 'insert', 'update', 'delete'
  final String payload;
  final String status; // 'pending', 'synced', 'error'
  final String? errorMessage;
  final DateTime createdAt;
  final DateTime? syncedAt;

  SyncRecord({
    this.id,
    required this.tableName,
    required this.recordId,
    required this.action,
    required this.payload,
    required this.status,
    this.errorMessage,
    required this.createdAt,
    this.syncedAt,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'table_name': tableName,
      'record_id': recordId,
      'action': action,
      'payload': payload,
      'status': status,
      'error_message': errorMessage,
      'created_at': createdAt.toIso8601String(),
      'synced_at': syncedAt?.toIso8601String(),
    };
  }

  factory SyncRecord.fromMap(Map<String, dynamic> map) {
    return SyncRecord(
      id: map['id'],
      tableName: map['table_name'],
      recordId: map['record_id'],
      action: map['action'],
      payload: map['payload'],
      status: map['status'],
      errorMessage: map['error_message'],
      createdAt: DateTime.parse(map['created_at']),
      syncedAt: map['synced_at'] != null ? DateTime.parse(map['synced_at']) : null,
    );
  }
}
