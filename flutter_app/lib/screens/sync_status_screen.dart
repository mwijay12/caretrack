import 'package:flutter/material.dart';

class SyncStatusScreen extends StatelessWidget {
  const SyncStatusScreen({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Cloud sync')),
    body: const Padding(
      padding: EdgeInsets.all(24),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Icon(Icons.cloud_off_outlined, size: 48, color: Color(0xFF517460)),
        SizedBox(height: 24),
        Text('Not available yet', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800)),
        SizedBox(height: 12),
        Text('This prototype stores records on this device only. It does not send them to Firebase or sync between devices.', style: TextStyle(fontSize: 16, height: 1.5)),
        SizedBox(height: 16),
        Text('Use fictional sample data until secure sign-in, storage and sync have been implemented and reviewed.'),
      ]),
    ),
  );
}
