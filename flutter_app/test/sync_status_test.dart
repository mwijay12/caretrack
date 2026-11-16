import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:caretrack_mobile/screens/sync_status_screen.dart';

void main() {
  testWidgets('explains that cloud sync is not available', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: SyncStatusScreen()));
    expect(find.text('Not available yet'), findsOneWidget);
    expect(find.textContaining('does not send them to Firebase'), findsOneWidget);
  });
}
