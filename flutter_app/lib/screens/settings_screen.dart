import 'package:flutter/material.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Settings')),
    body: ListView(padding: const EdgeInsets.all(20), children: const [
      Text('Storage', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
      SizedBox(height: 12),
      Card(child: ListTile(leading: Icon(Icons.phone_android), title: Text('Local prototype'), subtitle: Text('Data is stored only on this device and is not encrypted by this app.'))),
      SizedBox(height: 24),
      Text('About', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
      SizedBox(height: 12),
      Card(child: ListTile(leading: Icon(Icons.info_outline), title: Text('CareTrack Mobile'), subtitle: Text('Prototype · Use fictional sample data only'))),
    ]),
  );
}
