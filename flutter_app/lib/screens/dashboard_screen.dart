import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/sync_service.dart';
import '../database/database_helper.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  int _totalChildren = 0;
  int _unsyncedChildren = 0;
  int _totalRecords = 0;
  int _unsyncedRecords = 0;
  int _pendingSync = 0;

  final DatabaseHelper _db = DatabaseHelper();

  @override
  void initState() {
    super.initState();
    _loadStats();
  }

  Future<void> _loadStats() async {
    final totalChildren = await _db.getChildren().then((list) => list.length);
    final unsyncedChildren = await _db.getUnsyncedChildrenCount();
    final totalRecords = await _db.getHealthRecords().then((list) => list.length);
    final unsyncedRecords = await _db.getUnsyncedRecordsCount();
    final pendingSync = await _db.getPendingCount();

    setState(() {
      _totalChildren = totalChildren;
      _unsyncedChildren = unsyncedChildren;
      _totalRecords = totalRecords;
      _unsyncedRecords = unsyncedRecords;
      _pendingSync = pendingSync;
    });
  }

  Widget _statCard(String title, int value, Color color, IconData icon) {
    return Card(
      elevation: 2,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(icon, color: color),
                const Spacer(),
                if (value > 0)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: color.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      '$value',
                      style: TextStyle(color: color, fontWeight: FontWeight.bold),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 12),
            Text(title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Welcome to CareTrack',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          const Text(
            'Offline-first health data recording for children',
            style: TextStyle(color: Colors.grey),
          ),
          const SizedBox(height: 24),
          GridView.count(
            crossAxisCount: 2,
            crossAxisSpacing: 12,
            mainAxisSpacing: 12,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            children: [
              _statCard('Total Children', _totalChildren, Colors.blue, Icons.people),
              _statCard('Unsynced Children', _unsyncedChildren, Colors.orange, Icons.cloud_off),
              _statCard('Health Records', _totalRecords, Colors.green, Icons.medical_services),
              _statCard('Unsynced Records', _unsyncedRecords, Colors.orange, Icons.cloud_upload),
              _statCard('Pending Sync', _pendingSync, Colors.red, Icons.sync_problem),
            ],
          ),
          const SizedBox(height: 24),
          const Text(
            'Quick Actions',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: () => Navigator.pushNamed(context, '/record'),
                  icon: const Icon(Icons.add),
                  label: const Text('New Record'),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () => Navigator.pushNamed(context, '/sync'),
                  icon: const Icon(Icons.sync),
                  label: const Text('Sync Now'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
