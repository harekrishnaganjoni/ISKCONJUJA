# ISKCON Juja for Android

The member portal as an app (a Trusted Web Activity: the phone's own browser engine, full screen) with a home-screen widget that shows today's Vaishnava date.

- `app/src/main/java/.../Days.java` works out 400 days on the phone with `assets/calc.html`; `Widgets.java` draws them; `PlaceActivity.java` receives the place chosen in the portal; `WidgetActivity.java` (iskconjuja://widget) asks the phone to put the widget on the home screen; `UpdateActivity.java` (iskconjuja://update) installs a newer version from the portal; `ClockReceiver.java` draws again at midnight and after a change of time zone.
- `assets/gcal-engine.js` and `assets/say.js` are copies. After a change of `gcal-engine.js` or of the names in `gcal.js`: `python tools/copy_from_portal.py`.
- A new version: raise `versionCode` and `versionName` in `app/build.gradle`, then
  `ISKCON_KEYS=<folder outside the site>/keystore.properties gradle assembleRelease` (Gradle 8.14, Android SDK 36), and copy `app/build/outputs/apk/release/app-release.apk` to `/android/iskcon-juja.apk` of the site, and set `NEWEST` in `app-update.js` of the site to the new versionCode.
- The calls on the second line of the widget, one for each day of the month: `res/values/calls.xml`.
- The signing key is not here and must never be here. Its SHA-256 fingerprint is in `worker/index.js` (ANDROID). Another key would mean that every member has to remove the app and install it again.
