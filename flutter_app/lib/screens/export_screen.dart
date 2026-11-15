import 'dart:io';
import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';
import '../services/export_service.dart';

class ExportScreen extends StatefulWidget {
  const ExportScreen({super.key});

  @override
  State<ExportScreen> createState() => _ExportScreenState();
}

class _ExportScreenState extends State<ExportScreen> {
  bool _exporting = false;
  File? _exportedFile;

  Future<void> _exportAndShare() async {
    setState(() => _exporting = true);

    try {
      final service = ExportService();
      final file = await service.exportRecords();

      if (file != null && mounted) {
        setState(() => _exportedFile = file);
        await Share.shareXFiles(
          [XFile(file.path)],
          text: 'CareTrack data export - ${DateTime.now().toIso8601String()}',
        );
      } else {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Export failed')),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _exporting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Export Data')),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.backup, size: 80, color: Colors.blue),
            const SizedBox(height: 24),
            const Text(
              'Export Records',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            const Text(
              'Export all children and health records to a text file for backup or sharing.',
              textAlign: TextAlign.center,
              style: TextStyle(color: Colors.grey),
            ),
            const SizedBox(height: 32),
            SizedBox(
              width: double.infinity,
              height: 50,
              child: ElevatedButton.icon(
                onPressed: _exporting ? null : _exportAndShare,
                icon: _exporting
                    ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2))
                    : const Icon(Icons.file_download),
                label: Text(_exporting ? 'Exporting...' : 'Export & Share'),
              ),
            ),
            if (_exportedFile != null) ...[
              const SizedBox(height: 24),
              Card(
                child: ListTile(
                  leading: const Icon(Icons.check_circle, color: Colors.green),
                  title: const Text('Export ready'),
                  subtitle: Text(_exportedFile!.path),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
