
const $ = id => document.getElementById(id);

let espBase = "", mode = "AUTO", latest = {};

const sensorDefs = [
  ["MQ-2", "Smoke / LPG", "mq2"],
  ["MQ-4", "Methane (CH₄)", "mq4"],
  ["MQ-7", "Carbon Monoxide", "mq7"],
  ["MQ-135", "Air Quality", "mq135"],
  ["MQ-131", "Ozone (O₃)", "mq131"],
  ["NO₂", "Nitrogen Dioxide", "no2"],
  ["Dust Sensor", "PM1.0 · PM2.5 · PM10", "dust"]
];

// SENSOR DISPLAY
function renderSensors(data = {}) {
  latest = data;
  const grid = $("sensorGrid");
  grid.innerHTML = "";

  sensorDefs.forEach(([name, desc, key]) => {
    let val = key === "dust"
      ? `PM1.0 ${data.pm1 ?? "--"} · PM2.5 ${data.pm25 ?? "--"} · PM10 ${data.pm10 ?? "--"}`
      : `${data[key] ?? "--"}`;

    let el = document.createElement("article");
    el.className = "sensor-card";
    el.innerHTML = `<b>${name}</b><span>${desc}<br>${val}</span>`;

    let timer;

    el.addEventListener("pointerdown", () => {
      timer = setTimeout(() => showDetail(name, desc, val, data), 550);
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach(e => {
      el.addEventListener(e, () => clearTimeout(timer));
    });

    grid.appendChild(el);
  });
}

// SENSOR DETAILS
function showDetail(name, desc, val, data) {
  $("detailTitle").textContent = name;
  $("detailBody").innerHTML =
    `<p>${desc}</p><h2>${val}</h2><p class="muted">Long-press sensor card to view details.</p>`;

  $("detail").classList.add("show");
}

$("closeDetail").onclick = () => {
  $("detail").classList.remove("show");
};

// NAVIGATION
function nav(tab) {
  document.querySelectorAll(".page").forEach(x => x.classList.remove("active"));
  $(tab).classList.add("active");

  document.querySelectorAll("nav button").forEach(x => {
    x.classList.toggle("active", x.dataset.tab === tab);
  });
}

document.querySelectorAll("nav button").forEach(b => {
  b.onclick = () => nav(b.dataset.tab);
});

// ESP32 STATUS
function statusUI(d) {
  $("overall").textContent = d.overallAirQuality ?? d.status ?? "--";
  $("aqi").textContent = d.aqi ?? "--";
  $("overallHint").textContent = d.message ?? "Live ESP32 readings";

  $("temp").textContent = (d.temperature ?? "--") + " °C";
  $("humidity").textContent = (d.humidity ?? "--") + " %";
  $("pressure").textContent = (d.pressure ?? "--") + " hPa";

  renderSensors(d.sensors || d);
}

// ESP32 API
async function api(path, body) {
  if (!espBase) throw Error("Enter ESP32 IP first");

  let r = await fetch(espBase + path, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined
  });

  if (!r.ok) throw Error("ESP32 request failed: " + r.status);

  return r.json().catch(() => ({ ok: true }));
}

// REFRESH ESP32
async function refresh() {
  try {
    let d = await api("/api/status");

    statusUI(d);

    $("connection").textContent = "● Connected";
    $("connection").className = "pill online";
    $("connectStatus").textContent = "Connected to " + espBase;

  } catch (e) {
    $("connection").textContent = "● Disconnected";
    $("connection").className = "pill offline";
    $("connectStatus").textContent = e.message;
  }
}

// CONNECT DEVICE
$("connectBtn").onclick = () => {
  let v = $("espIp").value.trim();

  if (!v) return alert("Enter ESP32 IP address");

  espBase = (v.startsWith("http") ? v : "http://" + v).replace(/\/$/, "");

  refresh();
};

// AUTO / MANUAL
$("autoBtn").onclick = () => setMode("AUTO");
$("manualBtn").onclick = () => setMode("MANUAL");

async function setMode(m) {
  try {
    await api("/api/mode", { mode: m });

    mode = m;

    $("autoBtn").classList.toggle("selected", m === "AUTO");
    $("manualBtn").classList.toggle("selected", m === "MANUAL");

  } catch (e) {
    alert("Mode control needs ESP32 API: " + e.message);
  }
}

// LED AND BUZZER CONTROLS
document.querySelectorAll(".switch").forEach(b => {
  b.onclick = async () => {
    if (mode !== "MANUAL") {
      return alert("Switch to MANUAL mode first");
    }

    let on = b.textContent === "OFF";

    try {
      await api("/api/control", {
        device: b.dataset.device,
        state: on ? "ON" : "OFF"
      });

      b.textContent = on ? "ON" : "OFF";
      b.classList.toggle("on", on);

    } catch (e) {
      alert("Control needs ESP32 API: " + e.message);
    }
  };
});

// LCD PAGE CONTROL
document.querySelectorAll("[data-page]").forEach(b => {
  b.onclick = async () => {
    try {
      await api("/api/display", {
        page: Number(b.dataset.page)
      });

      alert("LCD page command sent");

    } catch (e) {
      alert("Display control needs ESP32 API: " + e.message);
    }
  };
});

// ENGLISH AND HINDI TRANSLATIONS
const translations = {

  en: {
    appearanceLanguage: "Appearance & Language",
    language: "Language",
    theme: "Theme",
    prefsNote: "Choose your preferred language and display theme.",

    espConnection: "ESP32 connection",
    appName: "AeroNex",
    brandSub: "SMART ENVIRONMENT",
    overallQuality: "OVERALL AIR QUALITY",
    status: "STATUS",

    environment: "Environment",
    temperature: "Temperature",
    humidity: "Humidity",
    pressure: "Pressure",

    pollutionIndicators: "Pollution indicators",
    eightModules: "8 sensor modules",
    ledIndicators: "LED indicators",
    autoManual: "Automatic / Manual",

    deviceControl: "Device control",
    controlNote: "Select how the ESP32 controls the status LEDs.",
    automatic: "Automatic",
    manual: "Manual",

    greenLed: "Green LED",
    yellowLed: "Yellow LED",
    redLed: "Red LED",
    buzzer: "Buzzer",

    lcdPage: "LCD display page",
    overview: "Overview",
    gases: "Gases",
    dust: "Dust",

    storedHistory: "Stored data history",
    historyNote: "Read saved records from your Google Sheet through your Apps Script web app.",
    sheetLabel: "Google Apps Script Web App URL",
    saveSheet: "Save Sheet URL",
    refreshHistory: "Refresh history",
    openSheet: "Open Google Sheet",

    dataRetention: "Data retention & permission",
    retentionMessage: "Auto-delete is OFF by default. Nothing will be deleted unless the Google Sheets owner explicitly approves it in Apps Script.",
    retentionPeriod: "Retention period: 2 months",
    deletionMessage: "Before enabling cleanup, permission is requested. If permission is denied or backup fails, data will not be deleted.",
    automaticDeletion: "Automatic deletion",
    backupDeletion: "Backup before deletion",
    offApproved: "OFF until approved",
    required: "Required",
    backupMessage: "Backups are saved in Google Drive. You can restore records from a backup spreadsheet if needed.",

    dateTime: "Date / Time",
    noHistory: "No history loaded yet.",
    connectSheet: "Connect your Google Sheet to load stored records.",

    sheetSaved: "Sheet URL saved on this phone.",
    loadingHistory: "Loading saved records…",
    loadedHistory: "Loaded {count} saved records.",
    loadHistoryError: "Could not load history. Check your Apps Script URL and connection.",
    noRecords: "No saved records returned.",

    settings: "Settings",
    home: "Home",
    control: "Control",
    history: "History",

    connectDevice: "Connect device",
    espIp: "ESP32 IP address",
    sensorModules: "Sensor modules",
    noUltrasonic: "No ultrasonic sensor is included."
  },

  hi: {
    appearanceLanguage: "दिखावट और भाषा",
    language: "भाषा",
    theme: "थीम",
    prefsNote: "अपनी पसंद की भाषा और थीम चुनें।",

    espConnection: "ESP32 कनेक्शन",
    appName: "AeroNex",
    brandSub: "स्मार्ट पर्यावरण",
    overallQuality: "कुल वायु गुणवत्ता",
    status: "स्थिति",

    environment: "पर्यावरण",
    temperature: "तापमान",
    humidity: "नमी",
    pressure: "वायुदाब",

    pollutionIndicators: "प्रदूषण संकेतक",
    eightModules: "8 सेंसर मॉड्यूल",
    ledIndicators: "LED संकेतक",
    autoManual: "ऑटोमैटिक / मैनुअल",

    deviceControl: "डिवाइस नियंत्रण",
    controlNote: "ESP32 द्वारा LED नियंत्रण का तरीका चुनें।",
    automatic: "ऑटोमैटिक",
    manual: "मैनुअल",

    greenLed: "हरी LED",
    yellowLed: "पीली LED",
    redLed: "लाल LED",
    buzzer: "बजर",

    lcdPage: "LCD डिस्प्ले पेज",
    overview: "ओवरव्यू",
    gases: "गैस",
    dust: "धूल",

    storedHistory: "सहेजा गया डेटा इतिहास",
    historyNote: "Google Sheet और Apps Script से सहेजा गया डेटा देखें।",
    sheetLabel: "Google Apps Script वेब ऐप URL",
    saveSheet: "शीट URL सेव करें",
    refreshHistory: "इतिहास रिफ्रेश करें",
    openSheet: "Google Sheet खोलें",

    dataRetention: "डेटा अवधि और अनुमति",
    retentionMessage: "डिफ़ॉल्ट रूप से ऑटो-डिलीट बंद है। Google Sheets के मालिक की अनुमति के बिना कोई डेटा नहीं हटाया जाएगा।",
    retentionPeriod: "डेटा अवधि: 2 महीने",
    deletionMessage: "डेटा हटाने से पहले अनुमति ली जाएगी। यदि अनुमति नहीं मिलती या Google Drive बैकअप असफल होता है, तो डेटा नहीं हटाया जाएगा।",
    automaticDeletion: "ऑटोमैटिक डेटा हटाना",
    backupDeletion: "डेटा हटाने से पहले बैकअप",
    offApproved: "अनुमति मिलने तक बंद",
    required: "अनिवार्य",
    backupMessage: "बैकअप Google Drive में सेव होगा। जरूरत पड़ने पर आप उसे वापस प्राप्त कर सकते हैं।",

    dateTime: "तारीख / समय",
    noHistory: "अभी तक कोई डेटा लोड नहीं हुआ है।",
    connectSheet: "डेटा देखने के लिए Google Sheet कनेक्ट करें।",

    sheetSaved: "शीट URL इस फोन में सेव हो गया है।",
    loadingHistory: "सेव किया गया डेटा लोड हो रहा है…",
    loadedHistory: "कुल {count} रिकॉर्ड लोड हुए।",
    loadHistoryError: "इतिहास लोड नहीं हो सका। Apps Script URL और इंटरनेट कनेक्शन जाँचें।",
    noRecords: "कोई सेव किया गया रिकॉर्ड नहीं मिला।",

    settings: "सेटिंग्स",
    home: "होम",
    control: "कंट्रोल",
    history: "इतिहास",

    connectDevice: "डिवाइस कनेक्ट करें",
    espIp: "ESP32 IP एड्रेस",
    sensorModules: "सेंसर मॉड्यूल",
    noUltrasonic: "इसमें अल्ट्रासोनिक सेंसर शामिल नहीं है।"
  }
};

// HISTORY STATUS TRANSLATION
let historyStatusKey = "noHistory";
let historyStatusArgs = {};

function setHistoryStatus(key, args = {}) {
  historyStatusKey = key;
  historyStatusArgs = args;

  const lang = localStorage.getItem("airMonitorLanguage") || "en";
  let message = translations[lang][key] || translations.en[key];

  Object.entries(args).forEach(([name, value]) => {
    message = message.replace(`{${name}}`, value);
  });

  $("historyStatus").textContent = message;
}

// HTML TRANSLATION SELECTORS
const translationSelectors = {
  appearanceLanguage: [".panel h3[data-i18n='appearanceLanguage']"],
  espConnection: ["#settings > h2"],
  deviceControl: ["#control > h2"],
  controlNote: ["#control .panel:first-of-type > p.muted"],
  storedHistory: ["#history > h2"],
  historyNote: ["#history > p.muted"],
  sheetLabel: ["label[for='sheetUrl']"],
  saveSheet: ["#saveSheet"],
  refreshHistory: ["#refreshHistory"],
  openSheet: ["#openSheet"],
  connectDevice: ["#connectBtn"],
  espIp: ["label[for='espIp']"],
  sensorModules: ["#settings .panel:last-child h3"],
  noUltrasonic: ["#settings .panel:last-child .muted"],
  temperature: [".grid.three .metric:nth-child(1) small"],
  humidity: [".grid.three .metric:nth-child(2) small"],
  pressure: [".grid.three .metric:nth-child(3) small"]
};

// APPLY LANGUAGE
function applyLanguage(lang) {
  if (!translations[lang]) lang = "en";

  localStorage.setItem("airMonitorLanguage", lang);
  document.documentElement.lang = lang;

  Object.entries(translationSelectors).forEach(([key, selectors]) => {
    selectors.forEach(selector => {
      document.querySelectorAll(selector).forEach(el => {
        el.dataset.i18n = key;
      });
    });
  });

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    const value = translations[lang][key];

    if (value) {
      el.textContent = value;
    }
  });

  // SENSOR DESCRIPTIONS
  if (lang === "hi") {
    sensorDefs.splice(
      0,
      sensorDefs.length,
      ["MQ-2", "धुआँ / LPG", "mq2"],
      ["MQ-4", "मीथेन (CH₄)", "mq4"],
      ["MQ-7", "कार्बन मोनोऑक्साइड", "mq7"],
      ["MQ-135", "वायु गुणवत्ता", "mq135"],
      ["MQ-131", "ओज़ोन (O₃)", "mq131"],
      ["NO₂", "नाइट्रोजन डाइऑक्साइड", "no2"],
      ["Dust Sensor", "PM1.0 · PM2.5 · PM10", "dust"]
    );
  } else {
    sensorDefs.splice(
      0,
      sensorDefs.length,
      ["MQ-2", "Smoke / LPG", "mq2"],
      ["MQ-4", "Methane (CH₄)", "mq4"],
      ["MQ-7", "Carbon Monoxide", "mq7"],
      ["MQ-135", "Air Quality", "mq135"],
      ["MQ-131", "Ozone (O₃)", "mq131"],
      ["NO₂", "Nitrogen Dioxide", "no2"],
      ["Dust Sensor", "PM1.0 · PM2.5 · PM10", "dust"]
    );
  }

  renderSensors(latest);
  setHistoryStatus(historyStatusKey, historyStatusArgs);
}

// APPLY THEME
function applyTheme(theme) {
  if (theme !== "light" && theme !== "dark") {
    theme = "dark";
  }

  localStorage.setItem("airMonitorTheme", theme);
  document.body.classList.toggle("light", theme === "light");
}

// LANGUAGE DROPDOWN
const languageSelect = $("languageSelect");

if (languageSelect) {
  languageSelect.value =
    localStorage.getItem("airMonitorLanguage") || "en";

  applyLanguage(languageSelect.value);

  languageSelect.addEventListener("change", () => {
    applyLanguage(languageSelect.value);
  });
}

// THEME DROPDOWN
const themeSelect = $("themeSelect");

if (themeSelect) {
  themeSelect.value =
    localStorage.getItem("airMonitorTheme") || "dark";

  applyTheme(themeSelect.value);

  themeSelect.addEventListener("change", () => {
    applyTheme(themeSelect.value);
  });
}

// GOOGLE SHEETS HISTORY
const sheetKey = "airMonitorSheetUrl";

$("sheetUrl").value = localStorage.getItem(sheetKey) || "";

$("saveSheet").onclick = () => {
  localStorage.setItem(sheetKey, $("sheetUrl").value.trim());
  setHistoryStatus("sheetSaved");
};

$("refreshHistory").onclick = loadHistory;

$("openSheet").onclick = () => {
  let u = $("sheetUrl").value.trim();

  if (u) {
    window.open(u, "_blank");
  } else {
    alert("Enter Apps Script URL first");
  }
};

// LOAD HISTORY
async function loadHistory() {
  let url = $("sheetUrl").value.trim();

  if (!url) {
    return alert("Enter your Google Apps Script Web App URL first");
  }

  setHistoryStatus("loadingHistory");

  try {
    let r = await fetch(url + "?action=history");

    if (!r.ok) throw Error("HTTP " + r.status);

    let data = await r.json();

    let rows = Array.isArray(data)
      ? data
      : (data.rows || data.history || []);

    $("historyRows").innerHTML =
      rows.slice(-100).reverse().map(x => `
        <tr>
          <td>${x.timestamp || x.dateTime || x.date || "--"}</td>
          <td>${x.pm25 ?? x.PM25 ?? "--"}</td>
          <td>${x.mq135 ?? x.MQ135 ?? "--"}</td>
          <td>${x.temperature ?? x.temp ?? "--"}</td>
          <td>${x.status ?? x.overallAirQuality ?? "--"}</td>
        </tr>
      `).join("") ||
      `<tr><td colspan="5">${translations[localStorage.getItem("airMonitorLanguage") || "en"].noRecords}</td></tr>`;

    setHistoryStatus("loadedHistory", { count: rows.length });

  } catch (e) {
    setHistoryStatus("loadHistoryError");
    $("historyStatus").textContent += " " + e.message;
  }
}

// INITIAL DISPLAY
renderSensors({});
setHistoryStatus("noHistory");

// AUTO REFRESH ESP32
setInterval(() => {
  if (espBase) refresh();
}, 5000);
