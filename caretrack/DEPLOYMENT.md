# CareTrack — Deployment & Local Setup Guide

CareTrack ni mfumo wa kisasa wa kusimamia vituo vya watoto (Children's Home Management System) uliojengwa kwa **Next.js 16**, **Firebase**, na **PWA (Progressive Web App)** capabilities.

---

## 1. Kuendesha Mradi Kwenye Kompyuta Yako (Local Environment Setup)

### Hatua ya 1: Hakikisha .env.local ipo kwa Usalama (Environment Variables)
Nia kuu ni kuhakikisha funguo (API keys) zako zote zinakaa salama na Hazipakiwi mtandaoni (Zimo kwenye `.gitignore`).

Weka faili la `.env.local` kwenye folda kuu la `caretrack/` na mfumo wa funguo zifuatazo:

```env
# Firebase Public Configuration Keys (Must match your Firebase Console project settings)
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
```

> ⚠️ **Angalizo la Usalama**: Faili la `.env.local` limewekwa kwenye `.gitignore` ili lisipakiwe kwenye GitHub repositories za umma.

### Hatua ya 2: Anzisha Mfumo Kwenye Localhost
Endesha amri hii kwenye Terminal:
```bash
npm run dev
```
Kisha fungua kivinjari chako (Chrome au Edge) na uingie:
[http://localhost:3000](http://localhost:3000)

---

## 2. Kujaribu Uwezo wa Desktop PC & PWA Offline Kwenye Localhost

1. **Desktop / PC Mode**:
   - Fungua `http://localhost:3000` kwenye PC yako.
   - Unaweza kukunja/kukunjua menu ya pembeni (Sidebar) ukitumia kitufe cha `<` au `>`.
2. **Kujaribu Offline Mode**:
   - Kwenye Chrome/Edge, fungua **F12 (DevTools)** -> nenda tab ya **Network**.
   - Badili sehemu ya **Online** iwe **Offline**.
   - Mfumo utakuonyesha **Offline Banner** na kuonyesha taarifa ulizokwisha kuzisoma kutoka kwenye kumbukumbu ya kompyuta yako (IndexedDB Cache).

---

## 3. Kuileta Mtandaoni Baadaye (Deployment Guide)

### Kutuma Vercel (Production Deployment)

1. Ingia [Vercel.com](https://vercel.com) na chagua **Import Repository** (`mwijay12/caretrack`).
2. Kwenye sehemu ya **Environment Variables** Vercel Dashboard, weka funguo zifuatazo kutoka `.env.local` yako:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
3. Bonyeza **Deploy**.
