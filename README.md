# Smart Air Monitor – Android APK starter

This is the updated Android app starter for the ESP32 Smart Air Pollution Monitoring project.

## Included
- 8 physical modules: MQ-2, MQ-4, MQ-7, MQ-135, MQ-131, NO2, Waveshare Dust Sensor (PM1.0/PM2.5/PM10), BME280.
- Three status LEDs: green (normal), yellow (moderate), red (high).
- Automatic and manual mode UI.
- Buzzer control and LCD page selection UI.
- Long-press sensor cards for details.
- Google Sheets history page that can fetch saved records from an Apps Script endpoint.

## Important: hardware/API integration is still required
This is the app interface and connection starter, not a finished verified hardware integration. Demo placeholders appear until ESP32 is connected. Controls require matching API routes in ESP32 firmware.

Expected ESP32 routes:
- `GET /api/status` returns JSON, e.g.
  `{"overallAirQuality":"MODERATE","aqi":74,"temperature":29,"humidity":55,"pressure":1008,"sensors":{"mq2":120,"mq4":80,"mq7":15,"mq135":160,"mq131":20,"no2":12,"pm1":10,"pm25":24,"pm10":35}}`
- `POST /api/mode` body `{"mode":"AUTO"}` or `{"mode":"MANUAL"}`
- `POST /api/control` body `{"device":"greenLed|yellowLed|redLed|buzzer","state":"ON|OFF"}`
- `POST /api/display` body `{"page":0}` through `{"page":3}`

Google Sheets history:
- Enter your Google Apps Script Web App URL in the History page.
- This starter requests `GET <URL>?action=history` and expects JSON array or `{ "rows": [...] }`.
- Your Apps Script must implement this read endpoint and allow the app origin (CORS). If the existing Apps Script only accepts POST to append data, it must be updated to return saved rows too.
- Use the exact Apps Script deployment URL belonging to your project. Do not share its secret token publicly.

## Build APK (Windows)
1. Install Node.js LTS and Android Studio.
2. Extract this folder and open it in VS Code.
3. Open VS Code Terminal in this folder:
   `npm install`
4. Add Android project once:
   `npx cap add android`
5. Sync:
   `npx cap sync android`
6. Open Android Studio:
   `npx cap open android`
7. Wait for Gradle sync, then Build > Build Bundle(s) / APK(s) > Build APK(s).

The app must be served over HTTPS or from the installed app. For local ESP32 HTTP access, Android cleartext is enabled for this prototype; browser-based HTTPS hosting can have mixed-content/CORS restrictions.


## Safe automatic deletion after 2 months (permission + backup)
- Auto-delete is OFF by default. No data is deleted automatically just by installing this app or script.
- Add `Google_Sheets_Auto_Delete_2_Months.gs` to the same Apps Script project as your existing ESP32 logger. Keep existing `doPost()` and `doGet()` functions.
- Change `RETENTION_SHEET_NAME` to the exact worksheet tab name. Ensure the timestamp column header is `Timestamp`, `Date & Time`, `DateTime`, `Date/Time`, or `Date`.
- In the Google Apps Script editor, select and run `askConsentAndEnableTwoMonthCleanup()` manually. It will ask:
  1. Allow automatic deletion of records older than 2 months? YES/NO.
  2. Create a Google Drive backup before every deletion? YES/NO.
- If the user selects NO to either question, automatic deletion stays OFF and no cleanup trigger is installed.
- If YES to both, a daily trigger is installed. Before deleting any old rows, the script makes a full copy of the spreadsheet in Google Drive. If backup creation fails, it does not delete rows.
- To stop future automatic cleanup, run `turnOffAutomaticDeletion()` manually.
- Backup copies remain in Google Drive until the owner removes them. This script does not automatically delete backups.
- Important: this is a one-time consent to enable the scheduled policy, not a fresh pop-up every day. Apps Script time triggers cannot show an interactive permission dialog while running in the background. The owner can turn it off at any time.
- Make a manual backup before first enabling, too.


## App preferences
- Settings includes English / Hindi language selection.
- Settings includes Dark / Light theme selection.
- Choices are saved on the phone using local storage and restored when the app is reopened.
