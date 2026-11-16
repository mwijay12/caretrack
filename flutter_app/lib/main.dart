import 'package:flutter/material.dart';
import 'screens/dashboard_screen.dart';
import 'screens/record_screen.dart';
import 'screens/records_screen.dart';
import 'screens/sync_status_screen.dart';
import 'screens/settings_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const CareTrackApp());
}

/// Local prototype only. Cloud sign-in and sync are intentionally not started
/// until the app has account-scoped storage and a verified security model.
class CareTrackApp extends StatelessWidget {
  const CareTrackApp({super.key});

  @override
  Widget build(BuildContext context) {
    const ink = Color(0xFF24483B);
    return MaterialApp(
      title: 'CareTrack',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(seedColor: ink, surface: const Color(0xFFF8F8F1)),
        scaffoldBackgroundColor: const Color(0xFFF8F8F1),
        appBarTheme: const AppBarTheme(backgroundColor: Color(0xFFF8F8F1), foregroundColor: ink),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: Colors.white,
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
        ),
      ),
      home: const HomeScreen(),
      routes: {
        '/record': (_) => const RecordScreen(),
        '/records': (_) => const RecordsScreen(),
        '/sync': (_) => const SyncStatusScreen(),
        '/settings': (_) => const SettingsScreen(),
      },
    );
  }
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _refresh = 0;

  Future<void> _open(String route) async {
    await Navigator.pushNamed(context, route);
    if (mounted) setState(() => _refresh++);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Row(children: [
          CircleAvatar(radius: 16, backgroundColor: Color(0xFF24483B), child: Icon(Icons.favorite, size: 16, color: Colors.white)),
          SizedBox(width: 9),
          Text('caretrack.', style: TextStyle(fontWeight: FontWeight.w800, letterSpacing: -0.8)),
        ]),
        actions: [IconButton(tooltip: 'Settings', onPressed: () => _open('/settings'), icon: const Icon(Icons.settings_outlined))],
      ),
      body: DashboardScreen(key: ValueKey(_refresh)),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
          child: FilledButton.icon(
            onPressed: () => _open('/record'),
            icon: const Icon(Icons.add),
            label: const Text('Add a record'),
            style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(54)),
          ),
        ),
      ),
    );
  }
}
