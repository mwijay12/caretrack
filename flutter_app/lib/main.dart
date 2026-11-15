import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:caretrack_mobile/services/sync_service.dart';
import 'package:caretrack_mobile/screens/dashboard_screen.dart';
import 'package:caretrack_mobile/screens/record_screen.dart';
import 'package:caretrack_mobile/screens/records_screen.dart';
import 'package:caretrack_mobile/screens/sync_status_screen.dart';

void main() {
  runApp(const CareTrackApp());
}

class CareTrackApp extends StatelessWidget {
  const CareTrackApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => SyncService()),
      ],
      child: MaterialApp(
        title: 'CareTrack',
        theme: ThemeData(
          useMaterial3: true,
          colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF2563EB)),
          appBarTheme: const AppBarTheme(
            centerTitle: true,
            elevation: 0,
          ),
        ),
        home: const HomeScreen(),
        routes: {
          '/record': (context) => const RecordScreen(),
          '/records': (context) => const RecordsScreen(),
          '/sync': (context) => const SyncStatusScreen(),
        },
      ),
    );
  }
}

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('CareTrack'),
        actions: [
          IconButton(
            icon: const Icon(Icons.sync),
            onPressed: () => Navigator.pushNamed(context, '/sync'),
          ),
        ],
      ),
      body: const DashboardScreen(),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => Navigator.pushNamed(context, '/record'),
        icon: const Icon(Icons.add),
        label: const Text('Record Data'),
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: 0,
        onTap: (index) {
          switch (index) {
            case 0:
              break;
            case 1:
              Navigator.pushNamed(context, '/records');
              break;
            case 2:
              Navigator.pushNamed(context, '/sync');
              break;
          }
        },
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.dashboard), label: 'Dashboard'),
          BottomNavigationBarItem(icon: Icon(Icons.list), label: 'Records'),
          BottomNavigationBarItem(icon: Icon(Icons.cloud_sync), label: 'Sync'),
        ],
      ),
    );
  }
}
