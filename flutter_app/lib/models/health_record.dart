class HealthRecord {
  final int? id;
  final String childLocalId;
  final String? childServerId;
  final String recordType; // e.g., 'vaccination', 'checkup', 'growth', 'medication'
  final String title;
  final String description;
  final DateTime recordDate;
  final String status; // 'pending', 'completed', 'follow_up'
  final bool isSynced;
  final DateTime createdAt;

  HealthRecord({
    this.id,
    required this.childLocalId,
    this.childServerId,
    required this.recordType,
    required this.title,
    required this.description,
    required this.recordDate,
    required this.status,
    this.isSynced = false,
    required this.createdAt,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'child_local_id': childLocalId,
      'child_server_id': childServerId,
      'record_type': recordType,
      'title': title,
      'description': description,
      'record_date': recordDate.toIso8601String(),
      'status': status,
      'is_synced': isSynced ? 1 : 0,
      'created_at': createdAt.toIso8601String(),
    };
  }

  factory HealthRecord.fromMap(Map<String, dynamic> map) {
    return HealthRecord(
      id: map['id'],
      childLocalId: map['child_local_id'],
      childServerId: map['child_server_id'],
      recordType: map['record_type'],
      title: map['title'],
      description: map['description'],
      recordDate: DateTime.parse(map['record_date']),
      status: map['status'],
      isSynced: map['is_synced'] == 1,
      createdAt: DateTime.parse(map['created_at']),
    );
  }
}
