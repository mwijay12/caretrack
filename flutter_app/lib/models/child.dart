class Child {
  final int? id;
  final String name;
  final String age;
  final String gender;
  final String healthCenter;
  final String? localId; // ID generated locally before sync
  final String? serverId; // ID assigned by server after sync
  final DateTime createdAt;
  final DateTime updatedAt;
  final bool isSynced;

  Child({
    this.id,
    required this.name,
    required this.age,
    required this.gender,
    required this.healthCenter,
    this.localId,
    this.serverId,
    required this.createdAt,
    required this.updatedAt,
    this.isSynced = false,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'age': age,
      'gender': gender,
      'health_center': healthCenter,
      'local_id': localId,
      'server_id': serverId,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
      'is_synced': isSynced ? 1 : 0,
    };
  }

  factory Child.fromMap(Map<String, dynamic> map) {
    return Child(
      id: map['id'],
      name: map['name'],
      age: map['age'],
      gender: map['gender'],
      healthCenter: map['health_center'],
      localId: map['local_id'],
      serverId: map['server_id'],
      createdAt: DateTime.parse(map['created_at']),
      updatedAt: DateTime.parse(map['updated_at']),
      isSynced: map['is_synced'] == 1,
    );
  }

  Child copyWith({
    int? id,
    String? name,
    String? age,
    String? gender,
    String? healthCenter,
    String? localId,
    String? serverId,
    DateTime? createdAt,
    DateTime? updatedAt,
    bool? isSynced,
  }) {
    return Child(
      id: id ?? this.id,
      name: name ?? this.name,
      age: age ?? this.age,
      gender: gender ?? this.gender,
      healthCenter: healthCenter ?? this.healthCenter,
      localId: localId ?? this.localId,
      serverId: serverId ?? this.serverId,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      isSynced: isSynced ?? this.isSynced,
    );
  }
}
