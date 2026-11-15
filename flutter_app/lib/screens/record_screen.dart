import 'dart:math';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../database/database_helper.dart';
import '../models/child.dart';
import '../models/health_record.dart';
import '../services/sync_service.dart';
import 'package:provider/provider.dart';

class RecordScreen extends StatefulWidget {
  const RecordScreen({super.key});

  @override
  State<RecordScreen> createState() => _RecordScreenState();
}

class _RecordScreenState extends State<RecordScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _ageController = TextEditingController();
  final _genderController = TextEditingController();
  final _centerController = TextEditingController();
  final _recordTypeController = TextEditingController();
  final _titleController = TextEditingController();
  final _descController = TextEditingController();
  final _db = DatabaseHelper();

  String _selectedGender = 'Male';
  String _selectedRecordType = 'Checkup';
  String _selectedStatus = 'Pending';
  DateTime _selectedDate = DateTime.now();
  bool _isSaving = false;

  final List<String> _genders = ['Male', 'Female', 'Other'];
  final List<String> _recordTypes = ['Checkup', 'Vaccination', 'Growth', 'Medication', 'Follow-up'];
  final List<String> _statuses = ['Pending', 'Completed', 'Follow-up'];

  String _generateLocalId() {
    final ts = DateTime.now().millisecondsSinceEpoch.toString();
    final rand = Random().nextInt(9999).toString().padLeft(4, '0');
    return 'LOCAL_${ts}_$rand';
  }

  Future<void> _saveRecord() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isSaving = true);

    try {
      final localId = _generateLocalId();

      // Save child
      final child = Child(
        name: _nameController.text.trim(),
        age: _ageController.text.trim(),
        gender: _selectedGender,
        healthCenter: _centerController.text.trim(),
        localId: localId,
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );
      final childDbId = await _db.insertChild(child);

      // Queue for sync
      final syncService = context.read<SyncService>();
      await syncService.markForSync(
        table: 'children',
        recordId: childDbId.toString(),
        data: child.toMap()..remove('id'),
      );

      // Save health record linked to child
      final healthRecord = HealthRecord(
        childLocalId: localId,
        recordType: _selectedRecordType,
        title: _titleController.text.trim(),
        description: _descController.text.trim(),
        recordDate: _selectedDate,
        status: _selectedStatus,
        createdAt: DateTime.now(),
      );
      await _db.insertHealthRecord(healthRecord);

      await syncService.markForSync(
        table: 'health_records',
        recordId: healthRecord.toMap()['id'].toString(),
        data: healthRecord.toMap()..remove('id'),
      );

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Data saved locally. Will sync when online.')),
        );
        Navigator.pop(context);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error saving: $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _isSaving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Record New Data')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            const Text('Child Information', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            TextFormField(
              controller: _nameController,
              decoration: const InputDecoration(labelText: 'Child Name', border: OutlineInputBorder()),
              validator: (v) => v == null || v.isEmpty ? 'Required' : null,
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _ageController,
              decoration: const InputDecoration(labelText: 'Age', border: OutlineInputBorder()),
              validator: (v) => v == null || v.isEmpty ? 'Required' : null,
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: _selectedGender,
              decoration: const InputDecoration(labelText: 'Gender', border: OutlineInputBorder()),
              items: _genders.map((g) => DropdownMenuItem(value: g, child: Text(g))).toList(),
              onChanged: (v) => setState(() => _selectedGender = v!),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _centerController,
              decoration: const InputDecoration(labelText: 'Health Center', border: OutlineInputBorder()),
              validator: (v) => v == null || v.isEmpty ? 'Required' : null,
            ),
            const SizedBox(height: 24),
            const Text('Health Record', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: _selectedRecordType,
              decoration: const InputDecoration(labelText: 'Record Type', border: OutlineInputBorder()),
              items: _recordTypes.map((t) => DropdownMenuItem(value: t, child: Text(t))).toList(),
              onChanged: (v) => setState(() => _selectedRecordType = v!),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _titleController,
              decoration: const InputDecoration(labelText: 'Title', border: OutlineInputBorder()),
              validator: (v) => v == null || v.isEmpty ? 'Required' : null,
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _descController,
              decoration: const InputDecoration(labelText: 'Description', border: OutlineInputBorder()),
              maxLines: 3,
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: _selectedStatus,
              decoration: const InputDecoration(labelText: 'Status', border: OutlineInputBorder()),
              items: _statuses.map((s) => DropdownMenuItem(value: s, child: Text(s))).toList(),
              onChanged: (v) => setState(() => _selectedStatus = v!),
            ),
            const SizedBox(height: 12),
            ListTile(
              title: const Text('Record Date'),
              subtitle: Text(DateFormat.yMMMd().format(_selectedDate)),
              trailing: const Icon(Icons.calendar_today),
              onTap: () async {
                final picked = await showDatePicker(
                  context: context,
                  initialDate: _selectedDate,
                  firstDate: DateTime(2020),
                  lastDate: DateTime(2030),
                );
                if (picked != null) setState(() => _selectedDate = picked);
              },
            ),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              height: 50,
              child: ElevatedButton(
                onPressed: _isSaving ? null : _saveRecord,
                child: _isSaving
                    ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2))
                    : const Text('Save Locally'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
