# CareTrack Mobile — Android prototype

This is a **local-only prototype**, not a production medical records app. Use fictional sample data only. The app stores records in unencrypted SQLite on the device, does not authenticate users, and does not sync or back up records. Uninstalling the app can remove the data. The prototype uses a separate `caretrack_prototype.db`; older `caretrack.db` data is not migrated or deleted. Android's automatic app backup is disabled; this does not make the local database encrypted or secure.

The earlier anonymous Firebase sync and export code remains in the repository for review but is **not connected to the running app**. It is not safe to enable as-is: local records are not isolated by user, the sync queue had inconsistent document IDs and failures, and its Firestore structure does not match the main CareTrack application. Do not enable it or use real patient information until authentication, account isolation, encryption, access controls and the sync contract are designed and tested.

## What the prototype does

- Opens directly to a local dashboard; no Firebase setup is required.
- Saves a child and an associated health record together in one SQLite transaction.
- Lists locally stored records and explains that cloud sync is unavailable.
- Uses Android as its first target; iOS has not been configured or tested.

## Run on Android

Install Flutter 3.29.3, Android Studio / Android SDK, and Java 17. Connect a device or start an Android emulator, then:

```sh
cd flutter_app
flutter doctor
flutter pub get
flutter analyze
flutter test
flutter run
```

To produce a **debug-only test APK**, run `flutter build apk --debug`. The file is `build/app/outputs/flutter-apk/app-debug.apk`. Debug APKs are for testing, not release. The Android application ID is still `com.example.caretrack_mobile`; choose the final ID and configure a private release signing key before distribution. Never commit signing keys or Firebase secrets.

## Automated checks

`.github/workflows/flutter.yml` runs analysis, tests and a debug APK build on Flutter changes on any branch, on pull requests, or via manual dispatch. After a successful run, download the `caretrack-android-debug` artifact. A workflow file alone does not mean a build has passed; this checkout needs to be pushed and the workflow run before an artifact exists.

Before any production use, verify behavior on real Android devices (including offline, low storage, process interruption and upgrade), implement the security work above, agree on the Firebase project and data model, and test against the actual deployed security rules. Screenshots or screen recordings shared for review must contain sample data only.
