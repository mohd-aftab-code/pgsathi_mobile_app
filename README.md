# PG Sathi Mobile App (`Expo / React Native`)

Complete React Native (Expo Router + NativeWind v4) mobile application for **Tenant**, **PG Owner**, **PG Manager**, and **Channel Partner**.

## Prerequisites
- **Node.js 20+ (Recommended: Node 22 LTS)** & `npm`
- **Expo Go** app installed on Android/iOS phone (or Android Studio Emulator / Xcode Simulator)

## Quick Setup (After Cloning)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment (`.env`)**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   - **If you are ONLY working on the Mobile App (no local backend):** keep `EXPO_PUBLIC_API_URL=https://pgsathi.in/api` in `.env`.
   - **If you are running the `pgsathi` Next.js backend locally on port `3005`:** remove or comment out `EXPO_PUBLIC_API_URL` in `.env` and start the backend with `npx next dev -H 0.0.0.0 -p 3005`. Keep phone and PC on the same Wi-Fi.

3. **Start the App**
   ```bash
   npx expo start -c
   ```
   - **On Phone:** Open Expo Go -> Scan the QR code (or use `--tunnel` if on different networks: `npx expo start --tunnel`).
   - **On Web Browser:** Press `w` in terminal or run `npm run web`.
   - **On Emulator:** Press `a` (Android) or `i` (iOS).

## Important Rules for Contributors
- Never put DB secrets, payment secrets, or private keys in `.env` — only `EXPO_PUBLIC_*` public URLs are allowed.
- Notice if you add/rename screens in `app/(owner)/manage/[id]/`, check `generate-manager-routes.js` if mirroring to Manager role.
- Verify TypeScript before pushing:
  ```bash
  npx tsc --noEmit
  ```
