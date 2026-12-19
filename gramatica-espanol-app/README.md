# Gramática Española (B1–C2) — Proyecto Capacitor

## Estructura incluida
- `package.json`
- `capacitor.config.ts`
- `www/index.html`
- `www/styles.css`
- `www/app.js`
- `www/temario.json` (15 temas de gramática B1–C2)

## Cómo compilar el APK (Android Studio / Gradle)
```bash
npm install
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```
El APK de prueba se generará en `android/app/build/outputs/apk/debug/app-debug.apk`.
