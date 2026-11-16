import 'package:flutter_test/flutter_test.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';
import 'package:caretrack_mobile/database/database_helper.dart';
import 'package:caretrack_mobile/models/child.dart';
import 'package:caretrack_mobile/models/health_record.dart';

void main() {
  sqfliteFfiInit();
  late Database database;
  late DatabaseHelper helper;
  final now = DateTime.utc(2026, 1, 1);

  Child child() => Child(name: 'Sample', age: '8', gender: 'Other', healthCenter: 'Sample centre', localId: 'sample-1', createdAt: now, updatedAt: now);
  HealthRecord record() => HealthRecord(childLocalId: 'sample-1', recordType: 'Checkup', title: 'Sample check', description: '', recordDate: now, status: 'Pending', createdAt: now);

  setUp(() async {
    database = await databaseFactoryFfi.openDatabase(inMemoryDatabasePath,
      options: OpenDatabaseOptions(version: 1, onCreate: DatabaseHelper.createSchema));
    helper = DatabaseHelper(database: database);
  });
  tearDown(() async => database.close());

  test('saves and reads a child and linked health record', () async {
    await helper.saveChildAndRecord(child(), record());
    expect((await helper.getChildren()).single.localId, 'sample-1');
    expect((await helper.getHealthRecords(childLocalId: 'sample-1')).single.title, 'Sample check');
  });

  test('rolls back the child if the health record cannot be saved', () async {
    await database.execute("CREATE TRIGGER fail_record BEFORE INSERT ON health_records BEGIN SELECT RAISE(ABORT, 'test failure'); END");
    await expectLater(helper.saveChildAndRecord(child(), record()), throwsA(isA<Exception>()));
    expect(await helper.getChildren(), isEmpty);
    expect(await helper.getHealthRecords(), isEmpty);
  });
}
