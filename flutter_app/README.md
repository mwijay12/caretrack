# CareTrack Mobile (Flutter)

Offline-first Flutter app for recording health data, with **Firebase** sync when back online.

## Features

- ✅ **Offline-first:** Save children profiles & health records to local SQLite (sqflite)
- ✅ **Firebase sync:** Syncs to Firestore when online (anonymous auth)
- ✅ **Auto-sync queue:** Pending items sync automatically on reconnect
- ✅ **Sync status dashboard:** Online/offline, pending counts, last error
- ✅ **Images:** Upload to Firebase Storage
- ✅ **GitHub Actions:** APK builds automatically on every push

## Tech Stack

- **Flutter** (Dart)
- **sqflite** — local SQLite database
- **connectivity_plus** — network state detection
- **firebase_core / cloud_firestore / firebase_auth / firebase_storage** — backend sync
- **provider** — state management

## Project Structure

```
lib/
  main.dart                 # App entry + Firebase init + auth wrapper
  firebase_options.dart     # Firebase config (replace with your project values)
  models/
    child.dart
    health_record.dart
    sync_record.dart
  database/
    database_helper.dart    # SQLite: children, health_records, sync_queue
  services/
    connectivity_service.dart
    sync_service.dart       # Firebase sync + offline queue
  screens/
    login_screen.dart
    dashboard_screen.dart
    record_screen.dart
    records_screen.dart
    sync_status_screen.dart
.github/workflows/flutter.yml  # CI/CD: builds APK on push
```

## Firebase Setup

1. Create a Firebase project at https://console.firebase.google.com
2. Add an Android app (package: `com.example.caretrack_mobile`)
3. Download `google-services.json` and place it in `flutter_app/android/app/`
4. Enable **Authentication** (Anonymous sign-in) and **Firestore**
5. Open `lib/firebase_options.dart` and replace the `REPLACE_WITH_*` values with your project config from Firebase Console → Project Settings → Your apps → Flutter

## Build APK

### Locally
```bash
cd flutter_app
flutter pub get
flutter doctor --android-licenses
flutter build apk --release
```
Output: `build/app/outputs/flutter-apk/app-release.apk`

### Via GitHub Actions
Push to `arena/9e042fa3-caretrack` or `main` — the APK is built automatically and uploaded as a workflow artifact (`caretrack-apk`).

## Sync Behavior

- Data is saved locally first (SQLite)
- When offline, records wait in the `sync_queue` table
- On reconnect, items are pushed to Firestore under `users/{uid}/{collection}`
- Anonymous auth means no email/password needed — each device gets its own user ID