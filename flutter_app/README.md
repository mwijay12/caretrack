# CareTrack Mobile (Flutter)

Offline-first Flutter app for recording health data, with automatic sync when back online.

## Features

- ✅ Record children profiles & health records entirely offline (SQLite local DB)
- ✅ Auto-sync queue — pending items sync when internet returns
- ✅ Connectivity listener (auto-triggers sync on reconnect)
- ✅ Sync status dashboard (online/offline, pending counts, last error)
- ✅ Dashboard with totals & unsynced counts
- ✅ Ready to build as Android APK

## Tech Stack

- **Flutter** (Dart)
- **sqflite** — local SQLite database
- **connectivity_plus** — network state detection
- **http** — REST API sync
- **provider** — state management

## Project Structure

```
lib/
  main.dart                 # App entry + routing
  models/
    child.dart              # Child profile model
    health_record.dart      # Health record model
    sync_record.dart        # Sync queue model
  database/
    database_helper.dart    # SQLite helper (children, health_records, sync_queue)
  services/
    connectivity_service.dart
    sync_service.dart       # Sync orchestration + offline queue
  screens/
    dashboard_screen.dart
    record_screen.dart
    records_screen.dart
    sync_status_screen.dart
```

## Setup & Build APK

1. **Install Flutter** (if not already): https://docs.flutter.dev/get-started/install

2. **Get dependencies**
   ```bash
   cd flutter_app
   flutter pub get
   ```

3. **Enable Android SDK licenses**
   ```bash
   flutter doctor --android-licenses
   ```

4. **Build APK**
   ```bash
   flutter build apk --release
   ```

   Output: `build/app/outputs/flutter-apk/app-release.apk`

5. **Install on device**
   ```bash
   flutter install
   ```

## Backend Sync Endpoints

The sync service posts to these example endpoints (update URLs in `lib/services/sync_service.dart`):

- `POST https://api.caretrack.example.com/sync/children`
- `POST https://api.caretrack.example.com/sync/health_records`

Each request body includes `{ action, record_id, data }`. The server should respond with `{ server_id: "..." }` for newly created records.

## Notes

- Data is saved locally first. When the device is offline, records sit in the `sync_queue` table and retry automatically once connectivity is restored.
- The app uses `usesCleartextTraffic="true"` for local/dev testing. For production, use HTTPS only.