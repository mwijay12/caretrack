import 'package:flutter/material.dart';
import '../database/database_helper.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  final _db = DatabaseHelper();
  late Future<List<int>> _counts = _loadCounts();

  Future<List<int>> _loadCounts() async {
    final children = await _db.getChildren();
    final records = await _db.getHealthRecords();
    return [children.length, records.length];
  }

  Future<void> _open(String route) async {
    await Navigator.pushNamed(context, route);
    if (mounted) {
      // Home is rebuilt after returning from its primary action. Routes opened
      // here may also change data, so refresh by replacing this screen's state.
      setState(() => _counts = _loadCounts());
    }
  }

  @override
  Widget build(BuildContext context) {
    const ink = Color(0xFF24483B);
    return ListView(padding: const EdgeInsets.fromLTRB(20, 20, 20, 24), children: [
      const Text('YOUR CARE SPACE', style: TextStyle(color: Color(0xFF647B6E), fontWeight: FontWeight.w700, letterSpacing: 1.5, fontSize: 11)),
      const SizedBox(height: 12),
      const Text('More room\nfor care.', style: TextStyle(fontFamily: 'serif', fontSize: 42, height: 1.04, letterSpacing: -1.5, color: ink)),
      const SizedBox(height: 14),
      const Text('Keep the little details together, right where you need them.', style: TextStyle(color: Color(0xFF5E7468), fontSize: 15, height: 1.5)),
      const SizedBox(height: 24),
      Container(
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(color: const Color(0xFFE4EDDF), borderRadius: BorderRadius.circular(18)),
        child: const Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Icon(Icons.phone_android_outlined, color: ink), SizedBox(width: 12),
          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('Local prototype', style: TextStyle(fontWeight: FontWeight.w800, color: ink)),
            SizedBox(height: 5),
            Text('Records stay on this device. Cloud sync and sign-in are not available yet.', style: TextStyle(height: 1.4, color: Color(0xFF425D4E))),
          ])),
        ]),
      ),
      const SizedBox(height: 28),
      const Text('At a glance', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: ink)),
      const SizedBox(height: 12),
      FutureBuilder<List<int>>(
        future: _counts,
        builder: (context, snapshot) {
          if (snapshot.hasError) return const Text('Could not load local records.');
          if (!snapshot.hasData) return const Center(child: CircularProgressIndicator());
          return Row(children: [
            Expanded(child: _StatCard(label: 'Children', value: snapshot.data![0], icon: Icons.people_outline)),
            const SizedBox(width: 12),
            Expanded(child: _StatCard(label: 'Health records', value: snapshot.data![1], icon: Icons.favorite_border)),
          ]);
        },
      ),
      const SizedBox(height: 28),
      const Text('Your workspace', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: ink)),
      const SizedBox(height: 10),
      _WorkspaceTile(icon: Icons.folder_open_outlined, title: 'Records', subtitle: 'View records saved on this device', onTap: () => _open('/records')),
      _WorkspaceTile(icon: Icons.cloud_outlined, title: 'Cloud sync', subtitle: 'Not available in this prototype', onTap: () => _open('/sync')),
      const SizedBox(height: 20),
      const Text('Prototype only · Use fictional sample data', style: TextStyle(fontSize: 12, color: Color(0xFF63786A))),
    ]);
  }
}

class _StatCard extends StatelessWidget {
  const _StatCard({required this.label, required this.value, required this.icon});
  final String label;
  final int value;
  final IconData icon;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.all(18),
    decoration: BoxDecoration(color: Colors.white, border: Border.all(color: const Color(0xFFDCE6DB)), borderRadius: BorderRadius.circular(18)),
    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Icon(icon, color: const Color(0xFF517460)), const SizedBox(height: 14),
      Text('$value', style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800, color: Color(0xFF24483B))),
      Text(label, style: const TextStyle(fontSize: 12, color: Color(0xFF5E7468))),
    ]),
  );
}

class _WorkspaceTile extends StatelessWidget {
  const _WorkspaceTile({required this.icon, required this.title, required this.subtitle, required this.onTap});
  final IconData icon;
  final String title, subtitle;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Card(
    color: Colors.white, elevation: 0,
    child: ListTile(leading: CircleAvatar(backgroundColor: const Color(0xFFE6EEE2), child: Icon(icon, color: const Color(0xFF24483B))), title: Text(title, style: const TextStyle(fontWeight: FontWeight.w700)), subtitle: Text(subtitle), trailing: const Icon(Icons.arrow_forward_ios, size: 16), onTap: onTap),
  );
}
