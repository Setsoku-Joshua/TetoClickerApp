# 🎮 Teto Clicker — Android Build & Play Store Publishing Guide

This project uses **Capacitor** to wrap the Teto Clicker web game into a native Android app.
Follow this guide step by step to go from these files to a published Play Store listing.

---

## 📋 Prerequisites

Install these on your computer before starting:

| Tool | Download |
|------|----------|
| **Node.js** (v18+) | https://nodejs.org |
| **Android Studio** | https://developer.android.com/studio |
| **Java JDK 17** | Bundled with Android Studio, or https://adoptium.net |

In Android Studio, after installing:
- Open **SDK Manager** → install **Android SDK 34** (Android 14)
- Open **SDK Manager** → SDK Tools tab → install **Android SDK Build-Tools 34**

---

## 🚀 Step 1: Install Dependencies

Open a terminal in this project folder (`TetoClickerApp/`) and run:

```bash
npm install
```

This installs Capacitor and its Android plugin.

---

## 🔗 Step 2: Sync Web Assets to Android

Run:
```bash
npx cap sync android
```

This copies everything from `www/` into `android/app/src/main/assets/public/` and sets up the Capacitor bridge. **Run this every time you change game files.**

---

## 📱 Step 3: Open in Android Studio

```bash
npx cap open android
```

This opens the `android/` folder as an Android Studio project.

Wait for Gradle to sync (watch the progress bar at the bottom). This may take a few minutes the first time.

---

## 🖼️ Step 4: Add App Icons

You need to replace the placeholder icons with real ones. In Android Studio:

1. Right-click `app/src/main/res` → **New → Image Asset**
2. Set **Icon Type** to "Launcher Icons (Adaptive and Legacy)"
3. Upload your Teto image as the foreground (use `www/images/tetoclick.png`)
4. Set background color to `#1a0a0e` (deep dark red-black)
5. Click **Next → Finish** — it generates all mipmap sizes automatically

---

## 🔑 Step 5: Generate a Release Keystore

**You only do this once. Keep the keystore file safe — you can never republish updates without it.**

Run this in your terminal (from the `android/` folder):

```bash
keytool -genkey -v -keystore teto-release-key.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias teto-key
```

Fill in the prompts (name, organization, etc.). Remember your passwords.

Place `teto-release-key.jks` in the `android/` folder.

Then open `android/app/build.gradle` and fill in the `signingConfigs` section:

```gradle
signingConfigs {
    release {
        storeFile file("teto-release-key.jks")
        storePassword "YOUR_KEYSTORE_PASSWORD"
        keyAlias "teto-key"
        keyPassword "YOUR_KEY_PASSWORD"
    }
}
```

Also uncomment `signingConfig signingConfigs.release` inside `buildTypes { release { ... } }`.

---

## 📦 Step 6: Build the Release APK / AAB

Google Play requires an **AAB (Android App Bundle)**, not a plain APK.

In Android Studio:
1. **Build → Generate Signed Bundle / APK**
2. Choose **Android App Bundle**
3. Select your keystore (`teto-release-key.jks`), enter passwords and alias
4. Choose **release** build variant
5. Click **Finish**

The output file will be at:
```
android/app/release/app-release.aab
```

---

## 🧪 Step 7: Test on a Device First

Before uploading, test on a real Android phone:

1. Enable **Developer Options** on your phone (tap Build Number 7 times in Settings → About Phone)
2. Enable **USB Debugging**
3. Connect phone to computer via USB
4. In Android Studio, select your device in the toolbar and click ▶ Run

Or build a debug APK:
```bash
# In the android/ folder:
./gradlew assembleDebug
# APK will be at: android/app/build/outputs/apk/debug/app-debug.apk
```
Transfer the APK to your phone and install it to test.

---

## 🏪 Step 8: Create a Google Play Developer Account

1. Go to https://play.google.com/console
2. Sign in with a Google account
3. Pay the one-time **$25 USD registration fee**
4. Complete account setup (name, address, etc.)

---

## 📤 Step 9: Create a New App on Play Console

1. Click **Create app**
2. Fill in:
   - **App name**: Teto Clicker
   - **Default language**: English
   - **App or Game**: Game
   - **Free or Paid**: Free
3. Accept the declarations and click **Create app**

---

## 📝 Step 10: Fill Out the Store Listing

Under **Grow → Store presence → Main store listing**:

| Field | Suggested content |
|-------|------------------|
| **App name** | Teto Clicker |
| **Short description** | Click Kasane Teto, earn Tetos, unlock upgrades & minigames! |
| **Full description** | A fan-made idle clicker game featuring Kasane Teto from UTAU/Vocaloid. Tap the main clicker to earn Tetos, buy upgrades, play rhythm minigames, go fishing at Teto's Pond, and Prestige for permanent bonuses. How many Tetos can you earn? |
| **App category** | Casual |
| **Screenshots** | Take screenshots on your phone/emulator (min 2, PNG/JPEG) |
| **Feature graphic** | 1024×500 px banner image |
| **App icon** | 512×512 px PNG |

For **Content rating**: complete the questionnaire (this game has no violence, no IAP, no user data collection — answer accordingly, you'll get a low rating like "Everyone").

---

## 🛡️ Step 11: Privacy Policy

Google requires a privacy policy. Since Teto Clicker:
- Stores save data only **locally** on-device (`localStorage`)
- Collects **no personal data**
- Has **no ads** or **in-app purchases**

You can generate a simple one at https://www.privacypolicygenerator.info or write:

> "Teto Clicker does not collect, store, or share any personal information. All game progress is saved locally on your device and is never transmitted anywhere."

Host it on a free service like GitHub Pages or Notion and paste the URL into Play Console.

---

## 🚦 Step 12: Upload the AAB and Release

1. In Play Console → **Release → Production → Create new release**
2. Upload your `app-release.aab`
3. Write release notes (e.g. "Initial release!")
4. Click **Review release → Start rollout to Production**

Google will review the app. This typically takes **a few hours to a few days** for a new developer account.

---

## 🔄 Updating the Game Later

When you make changes to your HTML/JS files:

1. Edit files in `www/`
2. Run `npx cap sync android`
3. Increment `versionCode` and `versionName` in `android/app/build.gradle`
4. Build a new AAB
5. Upload to Play Console as a new release

---

## ❓ Troubleshooting

| Problem | Fix |
|---------|-----|
| Gradle sync fails | File → Sync Project with Gradle Files; check JDK version is 17 |
| `npx cap sync` says no platform | Run `npm install` first |
| White screen on device | Check `www/index.html` exists; run `npx cap sync` again |
| Audio doesn't play | Normal on first load — Capacitor's WebView requires a user gesture, your game already handles this |
| Minigame iframes blank | Verify all HTML files (`minigame.html`, `pear_shuffle.html`, `TetoFishing.html`) are in `www/` |

---

## 📁 File Structure Reference

```
TetoClickerApp/
├── www/                        ← Your game files (edit these)
│   ├── index.html
│   ├── minigame.html
│   ├── TetoFishing.html
│   ├── pear_shuffle.html
│   ├── about.html
│   ├── index.css / index.js
│   ├── pear_shuffle.css / pear_shuffle.js
│   ├── images/
│   └── sounds/
├── android/                    ← Android Studio project (open this)
│   ├── app/
│   │   ├── build.gradle        ← Version numbers & signing config go here
│   │   ├── src/main/
│   │   │   ├── AndroidManifest.xml
│   │   │   ├── java/com/kasanemu/tetoclicker/MainActivity.java
│   │   │   └── res/            ← Icons and resources
│   │   └── proguard-rules.pro
│   ├── build.gradle
│   ├── settings.gradle
│   └── variables.gradle
├── capacitor.config.json       ← Capacitor settings
├── package.json
└── PUBLISHING.md               ← This file
```
