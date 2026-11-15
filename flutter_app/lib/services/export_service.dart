import 'dart:io';
import 'package:path_provider/path_provider.dart';
import '../database/database_helper.dart';
import '../models/child.dart';
import '../models/health_record.dart';

/// Export local records to a text/CSV file for backup or sharing.
class ExportService {
  final DatabaseHelper _db = DatabaseHelper();

  /// Export all children and their health records to a text file.
  Future<File?> exportRecords() async {
    try {
      final children = await _db.getChildren();
      final dir = await getApplicationDocumentsDirectory();
      final file = File('${dir.path}/caretrack_export_${DateTime.now().millisecondsSinceEpoch}.txt');

      final buffer = StringBuffer();
      buffer.writeln('CareTrack Export');
      buffer.writeln('Generated: ${DateTime.now().toIso8601String()}');
      buffer.writeln('=' * 50);
      buffer.writeln();

      for (final child in children) {
        buffer.writeln('Child: ${child.name}');
        buffer.writeln('  Age: ${child.age}');
        buffer.writeln('  Gender: ${child.gender}');
        buffer.writeln('  Health Center: ${child.healthCenter}');
        buffer.writeln('  Local ID: ${child.localId}');
        buffer.writeln('  Synced: ${child.isSynced ? "Yes" : "No"}');
        buffer.writeln('  Created: ${child.createdAt.toIso8601String()}');
        buffer.writeln();

        final records = await _db.getHealthRecords(childLocalId: child.localId!);
        if (records.isNotEmpty) {
          buffer.writeln('  Health Records:');
          for (final record in records) {
            buffer.writeln('    - ${record.title} (${record.recordType})');
            buffer.writeln('      Status: ${record.status}');
            buffer.writeln('      Date: ${record.recordDate.toIso8601String()}');
            buffer.writeln('      Synced: ${record.isSynced ? "Yes" : "No"}');
            buffer.writeln('      Description: ${record.description}');
          }
        }
        buffer.writeln('-' * 50);
        buffer.writeln();
      }

      await file.writeAsString(buffer.toString());
      return file;
    } catch (e) {
      return null;
    }
  }
}
