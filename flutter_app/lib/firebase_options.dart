import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/foundation.dart';

class FirebaseOptions {
  static FirebaseOptions get current => FirebaseOptions._();

  const FirebaseOptions._();

  Future<FirebaseApp> initializeApp() async {
    // Replace these with your actual Firebase project config from
    // Firebase Console -> Project settings -> General -> Your apps -> Flutter
    return await Firebase.initializeApp(
      options: const FirebaseOptions(
        apiKey: 'REPLACE_WITH_YOUR_API_KEY',
        appId: 'REPLACE_WITH_YOUR_APP_ID',
        messagingSenderId: 'REPLACE_WITH_YOUR_MESSAGING_SENDER_ID',
        projectId: 'REPLACE_WITH_YOUR_PROJECT_ID',
        storageBucket: 'REPLACE_WITH_YOUR_STORAGE_BUCKET',
        authDomain: 'REPLACE_WITH_YOUR_AUTH_DOMAIN',
      ),
    );
  }
}
