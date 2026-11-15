import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/sync_service.dart';
import '../services/connectivity_service.dart';
import '../database/database_helper.dart';

class SyncStatusScreen extends StatefulWidget {
  const SyncStatusScreen({super.key});

  @override
  State<SyncStatusScreen> createState() => _SyncStatusScreenState();
}

class _SyncStatusScreenState extends State<SyncStatusScreen> {
  final _db = DatabaseHelper();
  int _unsyncedChildren = 0;
  int _unsyncedRecords = 0;

  @override
  void initState() {
    super.initState();
    _loadCounts();
  }

  Future<void> _loadCounts() async {
    final u1 = await _db.getUnsyncedChildrenCount();
    final u2 = await _db.getUnsyncedRecordsCount();
    setState(() {
      _unsyncedChildren = u1;
      _unsyncedRecords = u2;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Consumer<SyncService>(
      builder: (context, sync, child) {
        return Scaffold(
          appBar: AppBar(title: const Text('Sync Status')),
          body: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              const Text('Connection', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Card(
                child: ListTile(
                  leading: Icon(
                    sync.isConnected ? Icons.wifi : Icons.wifi_off,
                    color: sync.isConnected ? Colors.green : Colors.red,
                  ),
                  title: Text(sync.isConnected ? 'Online' : 'Offline'),
                  subtitle: Text(sync.isConnected
                      ? 'Data will sync automatically'
                      : 'Data is stored locally until connection returns'),
                ),
              ),
              const SizedBox(height: 24),
              const Text('Pending Items', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Card(
                child: Column(
                  children: [
                    ListTile(
                      title: const Text('Unsynced Children'),
                      trailing: Text(_unsyncedChildren.toString(), style: const TextStyle(fontWeight: FontWeight.bold)),
                    ),
                    ListTile(
                      title: const Text('Unsynced Health Records'),
                      trailing: Text(_unsyncedRecords.toString(), style: const TextStyle(fontWeight: FontWeight.bold)),
                    ),
                    ListTile(
                      title: const Text('Sync Queue Items'),
                      trailing: Text(sync.pendingCount.toString(), style: const TextStyle(fontWeight: FontWeight.bold)),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),
              if (sync.lastSyncTime != null)
                Card(
                  child: ListTile(
                    title: const Text('Last Sync'),
                    subtitle: Text(sync.lastSyncTime!.toString()),
                  ),
                ),
              if (sync.lastSyncError != null)
                Card(
                  color: Colors.red.shade50,
                  child: ListTile(
                    leading: const Icon(Icons.error, color: Colors.red),
                    title: const Text('Last Error'),
                    subtitle: Text(sync.lastSyncError!),
                  ),
                ),
              const SizedBox(height: 32),
              SizedBox(
                width: double.infinity,
                height: 50,
                child: ElevatedButton.icon(
                  onPressed: sync.isSyncing ? null : () => sync.syncPendingData(),
                  icon: sync.isSyncing
                      ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2))
                      : const Icon(Icons.sync),
                  label: Text(sync.isSyncing ? 'Syncing...' : 'Sync Now'),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
