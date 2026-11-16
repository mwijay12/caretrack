import 'package:flutter/material.dart';
import '../database/database_helper.dart';
import '../models/child.dart';
import '../models/health_record.dart';

class RecordsScreen extends StatefulWidget {
  const RecordsScreen({super.key});

  @override
  State<RecordsScreen> createState() => _RecordsScreenState();
}

class _RecordsScreenState extends State<RecordsScreen> {
  final _db = DatabaseHelper();
  List<Child> _children = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadChildren();
  }

  Future<void> _loadChildren() async {
    final children = await _db.getChildren();
    if (!mounted) return;
    setState(() {
      _children = children;
      _loading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('All Records')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _children.isEmpty
              ? const Center(child: Text('No records yet'))
              : ListView.builder(
                  itemCount: _children.length,
                  itemBuilder: (context, index) {
                    final child = _children[index];
                    return Card(
                      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      child: ListTile(
                        leading: CircleAvatar(
                          child: Text(child.name.isNotEmpty ? child.name[0].toUpperCase() : '?'),
                        ),
                        title: Text(child.name),
                        subtitle: Text('${child.age} • ${child.gender} • ${child.healthCenter}'),
                        trailing: Icon(
                          Icons.phone_android_outlined,
                          color: const Color(0xFF517460),
                        ),
                        onTap: () => _showRecordDetail(context, child),
                      ),
                    );
                  },
                ),
    );
  }

  void _showRecordDetail(BuildContext context, Child child) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (context) {
        return FutureBuilder<List<HealthRecord>>(
          future: _db.getHealthRecords(childLocalId: child.localId!),
          builder: (context, snapshot) {
            if (snapshot.hasError) {
              return const Padding(padding: EdgeInsets.all(24), child: Text('Could not load health records.'));
            }
            if (!snapshot.hasData) {
              return const Padding(padding: EdgeInsets.all(24), child: Center(child: CircularProgressIndicator()));
            }
            final records = snapshot.data!;
            return Padding(
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(context).viewInsets.bottom,
                left: 16,
                right: 16,
                top: 16,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(child.name, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 8),
                  Text('ID: ${child.localId}'),
                  const Text('Saved on this device'),
                  const Divider(height: 24),
                  const Text('Health Records', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 8),
                  if (records.isEmpty)
                    const Text('No health records yet')
                  else
                    SizedBox(
                      height: 200,
                      child: ListView.builder(
                        itemCount: records.length,
                        itemBuilder: (context, i) {
                          final r = records[i];
                          return ListTile(
                            title: Text(r.title),
                            subtitle: Text('${r.recordType} • ${r.status}'),
                            trailing: Icon(
                              Icons.phone_android_outlined,
                              color: const Color(0xFF517460),
                            ),
                          );
                        },
                      ),
                    ),
                  const SizedBox(height: 16),
                ],
              ),
            );
          },
        );
      },
    );
  }
}
