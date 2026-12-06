const $=id=>document.getElementById(id);
let espBase="", mode="AUTO", latest={};
const sensorDefs=[
 ["MQ-2","Smoke / LPG","mq2"],["MQ-4","Methane (CH₄)","mq4"],["MQ-7","Carbon Monoxide","mq7"],
 ["MQ-135","Air Quality","mq135"],["MQ-131","Ozone (O₃)","mq131"],["NO₂","Nitrogen Dioxide","no2"],
 ["Dust Sensor","PM1.0 · PM2.5 · PM10","dust"]
];
function renderSensors(data={}){latest=data;const grid=$("sensorGrid");grid.innerHTML="";sensorDefs.forEach(([name,desc,key])=>{let val=key==="dust"?`PM1.0 ${data.pm1??"--"} · PM2.5 ${data.pm25??"--"} · PM10 ${data.pm10??"--"}`:`${data[key]??"--"}`;let el=document.createElement("article");el.className="sensor-card";el.innerHTML=`<b>${name}</b><span>${desc}<br>${val}</span>`;let timer;el.addEventListener("pointerdown",()=>{timer=setTimeout(()=>showDetail(name,desc,val,data),550)});["pointerup","pointerleave","pointercancel"].forEach(e=>el.addEventListener(e,()=>clearTimeout(timer)));grid.appendChild(el)})}
function showDetail(name,desc,val,data){$("detailTitle").textContent=name;$("detailBody").innerHTML=`<p>${desc}</p><h2>${val}</h2><p class="muted">Long-press sensor card to view details.</p>`;$("detail").classList.add("show")}
$("closeDetail").onclick=()=>$("detail").classList.remove("show");
function nav(tab){document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));$(tab).classList.add("active");document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("active",x.dataset.tab===tab))}
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>nav(b.dataset.tab));
function statusUI(d){$("overall").textContent=d.overallAirQuality??d.status??"--";$("aqi").textContent=d.aqi??"--";$("overallHint").textContent=d.message??"Live ESP32 readings";$("temp").textContent=(d.temperature??"--")+" °C";$("humidity").textContent=(d.humidity??"--")+" %";$("pressure").textContent=(d.pressure??"--")+" hPa";renderSensors(d.sensors||d)}
async function api(path,body){if(!espBase)throw Error("Enter ESP32 IP first");let r=await fetch(espBase+path,{method:body?"POST":"GET",headers:body?{"Content-Type":"application/json"}:{},body:body?JSON.stringify(body):undefined});if(!r.ok)throw Error("ESP32 request failed: "+r.status);return r.json().catch(()=>({ok:true}))}
async function refresh(){try{let d=await api("/api/status");statusUI(d);$("connection").textContent="● Connected";$("connection").className="pill online";$("connectStatus").textContent="Connected to "+espBase}catch(e){$("connection").textContent="● Disconnected";$("connection").className="pill offline";$("connectStatus").textContent=e.message}}
$("connectBtn").onclick=()=>{let v=$("espIp").value.trim();if(!v)return alert("Enter ESP32 IP address");espBase=(v.startsWith("http")?v:"http://"+v).replace(/\/$/,"");refresh()};
$("autoBtn").onclick=()=>setMode("AUTO");$("manualBtn").onclick=()=>setMode("MANUAL");
async function setMode(m){try{await api("/api/mode",{mode:m});mode=m;$("autoBtn").classList.toggle("selected",m==="AUTO");$("manualBtn").classList.toggle("selected",m==="MANUAL")}catch(e){alert("Mode control needs ESP32 API: "+e.message)}}
document.querySelectorAll(".switch").forEach(b=>b.onclick=async()=>{if(mode!=="MANUAL")return alert("Switch to MANUAL mode first");let on=b.textContent==="OFF";try{await api("/api/control",{device:b.dataset.device,state:on?"ON":"OFF"});b.textContent=on?"ON":"OFF";b.classList.toggle("on",on)}catch(e){alert("Control needs ESP32 API: "+e.message)}});
document.querySelectorAll("[data-page]").forEach(b=>b.onclick=async()=>{try{await api("/api/display",{page:Number(b.dataset.page)});alert("LCD page command sent")}catch(e){alert("Display control needs ESP32 API: "+e.message)}});
const sheetKey="airMonitorSheetUrl";$("sheetUrl").value=localStorage.getItem(sheetKey)||"";$("saveSheet").onclick=()=>{localStorage.setItem(sheetKey,$("sheetUrl").value.trim());$("historyStatus").textContent="Sheet URL saved on this phone."};
$("refreshHistory").onclick=loadHistory;$("openSheet").onclick=()=>{let u=$("sheetUrl").value.trim();if(u)window.open(u,"_blank");else alert("Enter Apps Script URL first")};
async function loadHistory(){let url=$("sheetUrl").value.trim();if(!url)return alert("Enter your Google Apps Script Web App URL first");$("historyStatus").textContent="Loading saved records…";try{let r=await fetch(url+"?action=history");if(!r.ok)throw Error("HTTP "+r.status);let data=await r.json();let rows=Array.isArray(data)?data:(data.rows||data.history||[]);$("historyRows").innerHTML=rows.slice(-100).reverse().map(x=>`<tr><td>${x.timestamp||x.dateTime||x.date||"--"}</td><td>${x.pm25??x.PM25??"--"}</td><td>${x.mq135??x.MQ135??"--"}</td><td>${x.temperature??x.temp??"--"}</td><td>${x.status??x.overallAirQuality??"--"}</td></tr>`).join("")||'<tr><td colspan="5">No saved records returned.</td></tr>';$("historyStatus").textContent=`Loaded ${rows.length} saved records.`}catch(e){$("historyStatus").textContent="Could not load history. Apps Script must support GET ?action=history and return JSON. "+e.message}}
renderSensors({});setInterval(()=>{if(espBase)refresh()},5000);


// Language and theme preferences (English / Hindi, Dark / Light)
const translations={
 en:{settingsTitle:"Settings",appearanceLanguage:"Appearance & Language",language:"Language",theme:"Theme",prefsNote:"Choose your preferred language and display theme.",espConnection:"ESP32 connection",brandSub:"SMART ENVIRONMENT",appName:"Air Monitor",overallQuality:"OVERALL AIR QUALITY",status:"STATUS",environment:"Environment",pollutionIndicators:"Pollution indicators",eightModules:"8 sensor modules",ledIndicators:"LED indicators",autoManual:"Automatic / Manual",deviceControl:"Device control",storedHistory:"Stored data history",home:"Home",control:"Control",history:"History",settings:"Settings",lcdPage:"LCD display page",automatic:"Automatic",manual:"Manual",overview:"Overview",gases:"Gases",dust:"Dust",dataRetention:"Data retention & permission"},
 hi:{settingsTitle:"सेटिंग्स",appearanceLanguage:"दिखावट और भाषा",language:"भाषा",theme:"थीम",prefsNote:"अपनी पसंद की भाषा और थीम चुनें।",espConnection:"ESP32 कनेक्शन",brandSub:"स्मार्ट पर्यावरण",appName:"एयर मॉनिटर",overallQuality:"कुल वायु गुणवत्ता",status:"स्थिति",environment:"पर्यावरण",pollutionIndicators:"प्रदूषण संकेतक",eightModules:"8 सेंसर मॉड्यूल",ledIndicators:"LED संकेतक",autoManual:"ऑटोमैटिक / मैनुअल",deviceControl:"डिवाइस नियंत्रण",storedHistory:"सहेजा गया डेटा",home:"होम",control:"कंट्रोल",history:"इतिहास",settings:"सेटिंग्स",lcdPage:"LCD डिस्प्ले पेज",automatic:"ऑटोमैटिक",manual:"मैनुअल",overview:"ओवरव्यू",gases:"गैस",dust:"धूल",dataRetention:"डेटा अवधि और अनुमति"}
};
function applyLanguage(lang){
 localStorage.setItem("airMonitorLanguage",lang);
 document.documentElement.lang=lang;
 document.querySelectorAll("[data-i18n]").forEach(el=>{
  const key=el.dataset.i18n;
  if(translations[lang] && translations[lang][key]) el.textContent=translations[lang][key];
 });
}
function applyTheme(theme){
 localStorage.setItem("airMonitorTheme",theme);
 document.body.classList.toggle("light",theme==="light");
}
const languageSelect=document.getElementById("languageSelect");
const themeSelect=document.getElementById("themeSelect");
if(languageSelect){languageSelect.value=localStorage.getItem("airMonitorLanguage")||"en";applyLanguage(languageSelect.value);languageSelect.addEventListener("change",()=>applyLanguage(languageSelect.value));}
if(themeSelect){themeSelect.value=localStorage.getItem("airMonitorTheme")||"dark";applyTheme(themeSelect.value);themeSelect.addEventListener("change",()=>applyTheme(themeSelect.value));}
