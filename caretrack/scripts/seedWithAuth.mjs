import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  getDocs,
  writeBatch,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBd3-qdPEbtrewTr9mla-CBJcadiLR92bQ",
  authDomain: "caretrack-4f175.firebaseapp.com",
  projectId: "caretrack-4f175",
  storageBucket: "caretrack-4f175.firebasestorage.app",
  messagingSenderId: "260470095964",
  appId: "1:260470095964:web:477fbb19f55c5855d42699",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function authenticate() {
  const credentials = [
    { email: "mwijaydavie@gmail.com", pass: "Jerusalem@2026" },
    { email: "mwijaydavie@gmail.com", pass: "CareTrack2026!" },
    { email: "mwijaydavie@gmail.com", pass: "Admin@123456" },
    { email: "admin@carecentre.org", pass: "Admin@123456" },
    { email: "admin@carecentre.org", pass: "CareTrack2026!" },
    { email: "demo@caretrack.org", pass: "DemoPass2026!" },
  ];

  for (const cred of credentials) {
    try {
      const res = await signInWithEmailAndPassword(auth, cred.email, cred.pass);
      console.log("Successfully authenticated as:", res.user.email);
      return res.user;
    } catch (e) {
      // try next
    }
  }

  // Try creating a dedicated seeder user
  try {
    const res = await createUserWithEmailAndPassword(auth, "mwijaydavie@gmail.com", "Jerusalem@2026");
    console.log("Created & authenticated user:", res.user.email);
    return res.user;
  } catch (e) {
    console.log("Creation failed:", e.message);
  }

  try {
    const res = await createUserWithEmailAndPassword(auth, "seeder@caretrack.org", "SeederPass2026!");
    console.log("Created & authenticated seeder user:", res.user.email);
    return res.user;
  } catch (e) {
    console.log("Seeder creation failed:", e.message);
  }

  return null;
}

authenticate().then((u) => {
  if (u) {
    console.log("Authenticated User UID:", u.uid);
    process.exit(0);
  } else {
    console.error("Failed to authenticate.");
    process.exit(1);
  }
});
