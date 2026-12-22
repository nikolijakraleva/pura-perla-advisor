// Pura Perla – Clean Skin Ritual Advisor
// Data: products.js, questions.js, rules.js (client data, not edited). Texts: i18n.js.

// ---------- State ----------
let answers = {};            // all answers, e.g. { skinType: "oily", problems: ["pores"] }
let currentIndex = 0;        // index of the current question in QUESTIONS
let lastQuestionIndex = 0;   // where "Change answers" goes back to
let currentScreen = "intro"; // intro | photo | question | result
let lastWeather = null;      // last weather shown, so it can be redrawn when the language changes
let aiSuggested = new Set(); // question ids that the AI suggested (until the person changes them)
let photoData = null;        // resized photo (base64), kept only in memory, never saved

const VISUAL_IDS = ["skinType", "problems", "blackheads", "acne"]; // what a photo can show
const PHOTO_MAX_SIDE = 768;
const PHOTO_ENDPOINT = "/.netlify/functions/analyze-skin";

// ---------- Small helpers ----------
const byId = (id) => document.getElementById(id);

// Creates an element with optional class and text (text is always set with textContent)
function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function showScreen(name, scroll = true) {
  currentScreen = name;
  byId("intro").hidden = name !== "intro";
  byId("photo-screen").hidden = name !== "photo";
  byId("question-screen").hidden = name !== "question";
  byId("result-screen").hidden = name !== "result";
  if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
}

// Writes a status message that is translated again when the language changes
function setStatus(id, key, vars) {
  const el = byId(id);
  if (!key) {
    delete el.dataset.statusKey;
    delete el.dataset.statusVars;
    el.textContent = "";
    return;
  }
  el.dataset.statusKey = key;
  el.dataset.statusVars = JSON.stringify(vars || {});
  el.textContent = t(key, vars);
}

function saveSetting(name, value) {
  try { localStorage.setItem(name, value); } catch (error) { /* storage can be blocked */ }
}

// ---------- Language ----------
function questionGroup(q) { return currentLang === "en" ? (GROUP_EN[q.group] || q.group) : q.group; }
function questionText(q) { return currentLang === "en" && QUESTION_EN[q.id] ? QUESTION_EN[q.id].text : q.text; }
function optionLabel(q, opt) {
  return currentLang === "en" && QUESTION_EN[q.id] && QUESTION_EN[q.id].options[opt.value]
    ? QUESTION_EN[q.id].options[opt.value]
    : opt.label;
}
function collectionName(product) {
  return currentLang === "en" ? (COLLECTION_EN[product.collection] || product.collection) : product.collection;
}

// Fills every element that has a data-i18n attribute with the text for the current language
function applyLanguage() {
  document.documentElement.lang = currentLang;
  document.title = t("docTitle");
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
  document.querySelectorAll("[data-status-key]").forEach((el) => {
    el.textContent = t(el.dataset.statusKey, JSON.parse(el.dataset.statusVars || "{}"));
  });
  byId("lang-mk").setAttribute("aria-pressed", String(currentLang === "mk"));
  byId("lang-en").setAttribute("aria-pressed", String(currentLang === "en"));
  byId("photo-preview").alt = t("photoPreviewAlt");
  applyTheme(getTheme());
}

function setLanguage(lang) {
  currentLang = lang;
  saveSetting("pp-lang", lang);
  applyLanguage();
  // Redraw the screen that is open (texts built in JavaScript)
  if (currentScreen === "question") {
    rememberSelection();
    showQuestion(currentIndex, false);
  } else if (currentScreen === "result") {
    showResult(false);
  }
}

// ---------- Light / dark mode ----------
function getTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const button = byId("theme-btn");
  button.textContent = theme === "dark" ? "☀" : "☾";
  button.setAttribute("aria-label", t(theme === "dark" ? "themeToLight" : "themeToDark"));
}

function toggleTheme() {
  const next = getTheme() === "dark" ? "light" : "dark";
  saveSetting("pp-theme", next);
  applyTheme(next);
}

// ---------- Routine logic ----------

// Turns the answers into true/false flags (see FLAGS in rules.js)
function getFlags(answers) {
  const problems = answers.problems || [];
  return {
    oily: answers.skinType === "oily",
    dry: answers.skinType === "dry",
    tight: ["tight", "partly-tight"].includes(answers.afterWash),
    sensitive: ["often", "very"].includes(answers.sensitivity),
    pores: problems.includes("pores"),
    peeling: problems.includes("dry-peeling"),
    spots: problems.includes("pigment-spots") || problems.includes("acne-marks"),
    blackheads: answers.blackheads !== undefined && answers.blackheads !== "no",
    acneRed: answers.acne === "red",
    acneWhiteOrNone: ["white", "none"].includes(answers.acne),
    anyAcne: problems.includes("acne") || (answers.acne !== undefined && answers.acne !== "none"),
    under14: answers.age === "under-14",
    over20: answers.age !== undefined && !["under-14", "14-20"].includes(answers.age),
    shortRoutine: answers.routineTime === "2-3-min",
    longRoutine: answers.routineTime === "10-min"
  };
}

// Returns the first routine set that fits, otherwise the Basic routine
function getRoutine(answers) {
  if (answers.skinType === "normal") return BASIC_ROUTINE;
  const flags = getFlags(answers);
  const found = ROUTINE_SETS.find(
    (set) => set.needs.every((f) => flags[f]) && !set.mustNot.some((f) => flags[f])
  );
  return found || BASIC_ROUTINE;
}

// Short role label for a product, from its name (our own label, not a product claim)
function getStepRole(product) {
  const name = product.name.toUpperCase();
  if (name.includes("САПУН") || name.includes("ОТСТРАНУВАЧ")) return t("roleCleanse");
  if (name.includes("ПИЛИНГ")) return t("rolePeel");
  if (name.includes("SERUM")) return t("roleSerum");
  if (name.includes("MOISTURIZER")) return t("roleHydration");
  if (name.includes("МАСКА")) return t("roleMask");
  return "";
}

// Explains in words why this routine was chosen (uses the client's own rules)
function buildWhy(routine) {
  byId("why-list").textContent = "";
  byId("why-card").hidden = false;
  if (routine.id === "basic") {
    if (answers.skinType !== "normal") {
      byId("why-card").hidden = true; // no explanation, just show the Basic routine
      return;
    }
    byId("why-intro").textContent = t("whyNormal");
    return;
  }
  byId("why-intro").textContent = t("whyCustom");
  routine.needs.forEach((flag) => {
    byId("why-list").appendChild(makeEl("li", "", t("flag_" + flag)));
  });
}

// ---------- Question screens ----------

function showQuestion(index, scroll = true) {
  currentIndex = index;
  const q = QUESTIONS[index];
  const saved = answers[q.id];

  byId("progress-text").textContent = t("progress", { n: index + 1, total: QUESTIONS.length });
  byId("progress-fill").style.width = `${((index + 1) / QUESTIONS.length) * 100}%`;
  byId("question-group").textContent = questionGroup(q);
  byId("question-text").textContent = questionText(q);
  byId("question-hint").textContent = q.multiple ? t("multiHint") : "";
  byId("ai-banner").hidden = aiSuggested.size === 0;
  byId("ai-badge").hidden = !aiSuggested.has(q.id);
  byId("error-msg").hidden = true;
  byId("back-btn").hidden = index === 0;
  byId("next-btn").textContent = index === QUESTIONS.length - 1 ? t("finish") : t("next");

  const box = byId("options");
  box.textContent = "";
  q.options.forEach((opt) => {
    const label = makeEl("label", "option");
    const input = document.createElement("input");
    input.type = q.multiple ? "checkbox" : "radio";
    input.name = q.id;
    input.value = opt.value;
    input.checked = q.multiple ? (saved || []).includes(opt.value) : saved === opt.value;
    input.addEventListener("change", () => refreshSelected());
    label.append(input, makeEl("span", "", optionLabel(q, opt)));
    box.appendChild(label);
  });
  refreshSelected();
  showScreen("question", scroll);
}

// Highlights the chosen options
function refreshSelected() {
  document.querySelectorAll("#options .option").forEach((label) => {
    label.classList.toggle("selected", label.querySelector("input").checked);
  });
}

// Reads the chosen value(s) of the current question
function readSelection() {
  const q = QUESTIONS[currentIndex];
  const checked = Array.from(document.querySelectorAll("#options input:checked")).map((i) => i.value);
  return q.multiple ? checked : checked[0];
}

// Keeps the current choice when the screen is redrawn (for example after a language change)
function rememberSelection() {
  const q = QUESTIONS[currentIndex];
  const value = readSelection();
  const empty = q.multiple ? value.length === 0 : value === undefined;
  if (empty) return;
  if (JSON.stringify(answers[q.id]) !== JSON.stringify(value)) aiSuggested.delete(q.id);
  answers[q.id] = value;
}

function handleNext() {
  const q = QUESTIONS[currentIndex];
  const value = readSelection();
  const empty = q.multiple ? value.length === 0 : value === undefined;
  if (empty) {
    const msg = byId("error-msg");
    msg.textContent = t(q.multiple ? "errMulti" : "errSingle");
    msg.hidden = false;
    return;
  }
  if (JSON.stringify(answers[q.id]) !== JSON.stringify(value)) aiSuggested.delete(q.id);
  answers[q.id] = value;

  // Early stop: normal skin gets the Basic routine right away
  if (q.id === "skinType" && value === "normal") {
    lastQuestionIndex = currentIndex;
    showResult();
    return;
  }
  if (currentIndex === QUESTIONS.length - 1) {
    lastQuestionIndex = currentIndex;
    showResult();
    return;
  }
  showQuestion(currentIndex + 1);
}

function handleBack() {
  if (currentIndex > 0) showQuestion(currentIndex - 1);
}

// ---------- Result screen ----------

// Finds the short label of an answer, e.g. "oily" -> "Масна" / "Oily"
function labelFor(questionId, value) {
  const q = QUESTIONS.find((item) => item.id === questionId);
  const opt = q && q.options.find((o) => o.value === value);
  return opt ? optionLabel(q, opt).split(" – ")[0].replace(/\.$/, "") : null;
}

function buildProfile() {
  const box = byId("profile");
  box.textContent = "";
  const skin = labelFor("skinType", answers.skinType);
  const age = labelFor("age", answers.age);
  [skin && t("chipSkin", { v: skin }), age && t("chipAge", { v: age })].filter(Boolean).forEach((text) => {
    box.appendChild(makeEl("span", "chip", text));
  });
}

// Builds one product card (image, name, collection, buttons). Everything links to puraperla.mk.
function buildProductCard(product, stepNumber) {
  const card = makeEl("article", "product-card");

  const img = document.createElement("img");
  img.className = "product-image";
  img.src = product.image;
  img.alt = product.name;
  img.loading = "lazy";
  const imgLink = makeEl("a", "product-image-link");
  imgLink.href = product.url;
  imgLink.target = "_blank";
  imgLink.rel = "noopener";
  imgLink.appendChild(img);
  card.appendChild(imgLink);

  const body = makeEl("div", "product-body");
  const role = getStepRole(product);
  body.appendChild(makeEl("p", "step-label", role ? `${stepNumber}. ${role}` : `${stepNumber}.`));
  const nameLink = makeEl("a", "", product.name);
  nameLink.href = product.url;
  nameLink.target = "_blank";
  nameLink.rel = "noopener";
  const title = makeEl("h3", "product-name");
  title.appendChild(nameLink);
  body.appendChild(title);
  body.appendChild(makeEl("p", "product-meta", `${collectionName(product)} · ${product.size}`));

  if (!product.inStock) {
    body.appendChild(makeEl("span", "stock-label", t("outOfStock")));
  }
  // No prices are shown. The button opens the product page, where the customer adds it to the shop cart.
  const actions = makeEl("div", "product-actions");
  const cartBtn = makeEl("a", "btn btn-primary" + (product.inStock ? "" : " disabled"), t("cartBtn"));
  cartBtn.href = product.url;
  cartBtn.target = "_blank";
  cartBtn.rel = "noopener";
  const infoBtn = makeEl("a", "btn btn-secondary", t("moreBtn"));
  infoBtn.href = product.url;
  infoBtn.target = "_blank";
  infoBtn.rel = "noopener";
  actions.append(cartBtn, infoBtn);
  body.appendChild(actions);

  card.appendChild(body);
  return card;
}

// Texts for products that the shop does not sell yet (see "missing" in rules.js)
function missingText(item) {
  return item.startsWith("Lavender soap") ? t("missingLavender") : item;
}

function showResult(scroll = true) {
  const routine = getRoutine(answers);
  const isBasic = routine.id === "basic";

  byId("result-title").textContent = t(isBasic ? "resultTitleBasic" : "resultTitleCustom");
  byId("result-note").textContent = isBasic
    ? t("resultNoteBasic")
    : t("resultNoteCustom", { n: routine.products.length });
  buildProfile();

  const list = byId("product-list");
  list.textContent = "";
  routine.products.forEach((id, i) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (product) list.appendChild(buildProductCard(product, i + 1));
  });

  const missingBox = byId("missing-note");
  if (routine.missing && routine.missing.length > 0) {
    missingBox.textContent = routine.missing.map(missingText).join(" · ");
    missingBox.hidden = false;
  } else {
    missingBox.hidden = true;
  }

  buildWhy(routine);
  if (scroll) {
    lastWeather = null;
    resetWeather();
    setStatus("share-status", "");
  } else if (lastWeather) {
    showWeather(lastWeather); // redraw in the new language
  }
  showScreen("result", scroll);
}

// ---------- Extra: skin-weather tip (Open-Meteo, no API key) ----------

// Gets today's weather and a 3-day forecast for coordinates
async function fetchForecast(latitude, longitude, cityName, cityKey) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    "&current=temperature_2m,relative_humidity_2m,wind_speed_10m" +
    "&daily=uv_index_max,temperature_2m_max,temperature_2m_min&forecast_days=3&timezone=auto";
  const response = await fetch(url);
  if (!response.ok) throw new Error("Forecast failed");
  const data = await response.json();
  const days = data.daily.time.map((date, i) => ({
    dow: new Date(date).getUTCDay(),
    max: Math.round(data.daily.temperature_2m_max[i]),
    min: Math.round(data.daily.temperature_2m_min[i]),
    uv: Math.round(data.daily.uv_index_max[i] * 10) / 10
  }));
  return {
    city: cityName,
    cityKey: cityKey,
    temperature: Math.round(data.current.temperature_2m),
    humidity: Math.round(data.current.relative_humidity_2m),
    windSpeed: Math.round(data.current.wind_speed_10m),
    uvIndexMax: days[0].uv,
    days: days,
    isSample: false
  };
}

// Finds a city with the geocoding API, then loads its weather. Throws "NOT_FOUND" if unknown.
async function fetchWeather(city) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=${currentLang}`;
  const geoResponse = await fetch(geoUrl);
  if (!geoResponse.ok) throw new Error("Geocoding failed");
  const geo = await geoResponse.json();
  if (!geo.results || geo.results.length === 0) throw new Error("NOT_FOUND");
  const place = geo.results[0];
  return fetchForecast(place.latitude, place.longitude, place.name, null);
}

// Asks the browser for the position (it stays on the device, nothing is saved)
function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("NO_GEO"));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, () => reject(new Error("NO_GEO")), { timeout: 10000 });
  });
}

// UV level in words
function getUvLevel(uv) {
  if (uv < 3) return t("uvLow");
  if (uv < 6) return t("uvMid");
  if (uv < 8) return t("uvHigh");
  return t("uvVeryHigh");
}

// Our own if / else rules: general care tips from the weather and the answers (not medical advice)
function getSkinWeatherTips(weather, answers) {
  const tips = [];
  if (weather.uvIndexMax >= 3) {
    tips.push(t("tipUv", { level: getUvLevel(weather.uvIndexMax) }));
    if (answers.spf === "never" || answers.spf === "sometimes") tips.push(t("tipSpf"));
  }
  if (weather.temperature <= 5) {
    tips.push(t("tipCold"));
    if (answers.seasons === "dry-winter") tips.push(t("tipColdSeason"));
  } else if (weather.temperature >= 28) {
    tips.push(t("tipHot"));
    if (answers.seasons === "oily-summer") tips.push(t("tipHotSeason"));
  }
  if (weather.windSpeed !== undefined && weather.windSpeed >= 25) {
    tips.push(t("tipWind"));
    if (answers.seasons === "irritated") tips.push(t("tipWindSeason"));
  }
  if (weather.humidity <= 40) tips.push(t("tipDry"));
  if (tips.length === 0) tips.push(t("tipMild"));
  return tips;
}

function resetWeather() {
  setStatus("weather-status", "");
  ["weather-summary", "weather-stats", "weather-tips", "weather-days"].forEach((id) => {
    byId(id).hidden = true;
  });
}

// Shows the summary, small stat chips, the tips and the 3-day forecast
function showWeather(weather) {
  lastWeather = weather;
  const cityName = weather.cityKey ? t(weather.cityKey) : weather.city;
  byId("weather-summary").textContent = cityName + (weather.isSample ? t("wSample") : "");
  byId("weather-summary").hidden = false;

  const stats = byId("weather-stats");
  stats.textContent = "";
  const items = [`${weather.temperature}°C`, t("wHumidity", { v: weather.humidity })];
  if (weather.windSpeed !== undefined) items.push(t("wWind", { v: weather.windSpeed }));
  items.push(t("wUv", { v: weather.uvIndexMax, level: getUvLevel(weather.uvIndexMax) }));
  items.forEach((text) => stats.appendChild(makeEl("span", "chip", text)));
  stats.hidden = false;

  const tipList = byId("weather-tips");
  tipList.textContent = "";
  getSkinWeatherTips(weather, answers).forEach((tip) => tipList.appendChild(makeEl("li", "", tip)));
  tipList.hidden = false;

  const daysBox = byId("weather-days");
  daysBox.textContent = "";
  if (weather.days) {
    weather.days.forEach((day) => {
      const box = makeEl("div", "weather-day");
      box.appendChild(makeEl("strong", "", STRINGS[currentLang].weekdays[day.dow]));
      box.appendChild(makeEl("span", "", `${day.max}° / ${day.min}°`));
      box.appendChild(makeEl("span", "uv-small", `UV ${day.uv}`));
      daysBox.appendChild(box);
    });
    daysBox.hidden = false;
  }
}

// Loads the weather with a loading message, error messages and the sample fallback
async function loadWeather(getWeather) {
  const buttons = [byId("weather-btn"), byId("locate-btn")];
  resetWeather();
  setStatus("weather-status", "wLoading");
  buttons.forEach((b) => { b.disabled = true; });
  try {
    showWeather(await getWeather());
    setStatus("weather-status", "");
  } catch (error) {
    if (error.message === "NOT_FOUND") {
      setStatus("weather-status", "wNotFound");
    } else if (error.message === "NO_GEO") {
      setStatus("weather-status", "wNoGeo");
    } else {
      setStatus("weather-status", "wFallback");
      showWeather(SAMPLE_WEATHER);
    }
  } finally {
    buttons.forEach((b) => { b.disabled = false; });
  }
}

function handleWeather() {
  const city = byId("city-input").value.trim();
  if (city === "") {
    setStatus("weather-status", "wNeedCity");
    return;
  }
  loadWeather(() => fetchWeather(city));
}

function handleLocate() {
  loadWeather(async () => {
    const position = await getPosition();
    return fetchForecast(position.coords.latitude, position.coords.longitude, "", "locationYou");
  });
}

// ---------- Extra: print and share the routine ----------

// Plain text version of the routine (stays on the customer's device)
function buildShareText() {
  const routine = getRoutine(answers);
  const lines = [t("shareHeading")];
  routine.products.forEach((id, i) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (product) lines.push(`${i + 1}. ${product.name} – ${product.url}`);
  });
  return lines.join("\n");
}

async function handleShare() {
  const text = buildShareText();
  try {
    if (navigator.share) {
      await navigator.share({ title: t("shareTitle"), text });
    } else {
      await navigator.clipboard.writeText(text);
      setStatus("share-status", "shareCopied");
    }
  } catch (error) {
    setStatus("share-status", "shareFailed");
  }
}

// ---------- Extra: photo import with AI suggestions ----------
// The photo is resized in the browser, sent once to the Netlify function, and then forgotten.
// The AI only SUGGESTS answers. The client's rules (getRoutine) still choose the products.

// Keeps only answers that really exist in questions.js (the AI reply is never trusted blindly)
function sanitizeSuggestion(raw) {
  const clean = {};
  if (!raw || typeof raw !== "object") return clean;
  VISUAL_IDS.forEach((id) => {
    const q = QUESTIONS.find((item) => item.id === id);
    const valid = q.options.map((o) => o.value);
    const value = raw[id];
    if (q.multiple) {
      if (Array.isArray(value)) {
        const filtered = value.filter((v) => valid.includes(v));
        if (filtered.length > 0) clean[id] = Array.from(new Set(filtered));
      }
    } else if (valid.includes(value)) {
      clean[id] = value;
    }
  });
  return clean;
}

function updateAnalyzeButton() {
  byId("photo-analyze").disabled = !(photoData && byId("photo-consent").checked);
}

function clearPhoto() {
  photoData = null;
  byId("photo-preview").hidden = true;
  byId("photo-preview").removeAttribute("src");
  byId("photo-input").value = "";
  updateAnalyzeButton();
}

function openPhotoScreen() {
  clearPhoto();
  byId("photo-consent").checked = false;
  setStatus("photo-status", "");
  updateAnalyzeButton();
  showScreen("photo");
}

// Draws the photo smaller on a canvas. This also removes hidden data such as GPS location.
function resizePhoto(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("bad image"));
    };
    img.src = url;
  });
}

async function handlePhotoChosen(event) {
  const file = event.target.files[0];
  if (!file) return;
  photoData = null;
  updateAnalyzeButton();
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    setStatus("photo-status", "photoBadType");
    return;
  }
  if (file.size > 15 * 1024 * 1024) {
    setStatus("photo-status", "photoTooBig");
    return;
  }
  try {
    const dataUrl = await resizePhoto(file);
    photoData = dataUrl.split(",")[1];
    const preview = byId("photo-preview");
    preview.src = dataUrl;
    preview.hidden = false;
    setStatus("photo-status", "");
  } catch (error) {
    setStatus("photo-status", "photoReadError");
  }
  updateAnalyzeButton();
}

async function analyzePhoto() {
  if (!photoData || !byId("photo-consent").checked) return;
  byId("photo-analyze").disabled = true;
  setStatus("photo-status", "photoAnalyzing");
  try {
    const response = await fetch(PHOTO_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: photoData, mediaType: "image/jpeg" })
    });
    if (response.status === 429) {
      setStatus("photo-status", "photoBusy");
      return;
    }
    if (!response.ok) {
      setStatus("photo-status", "photoUnavailable");
      return;
    }
    const data = await response.json();
    const suggestion = data.error ? {} : sanitizeSuggestion(data.answers);
    if (Object.keys(suggestion).length === 0) {
      setStatus("photo-status", "photoNoSkin");
      return;
    }
    answers = Object.assign({}, suggestion);
    aiSuggested = new Set(Object.keys(suggestion));
    clearPhoto();
    setStatus("photo-status", "");
    showQuestion(0);
  } catch (error) {
    setStatus("photo-status", "photoUnavailable");
  } finally {
    updateAnalyzeButton();
  }
}

// ---------- Footer: address opens Apple Maps (iPhone, iPad, Mac) or Google Maps ----------
function setupMapLink() {
  const query = encodeURIComponent("Орце Николов 107, Дебар Маало, Скопје");
  const isApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  byId("map-link").href = isApple
    ? `https://maps.apple.com/?q=${query}`
    : `https://www.google.com/maps/search/?api=1&query=${query}`;
}

// ---------- Buttons ----------

function startOver() {
  answers = {};
  aiSuggested = new Set();
  lastWeather = null;
}

byId("start-btn").addEventListener("click", () => {
  startOver();
  showQuestion(0);
});
byId("photo-open-btn").addEventListener("click", openPhotoScreen);
byId("photo-back").addEventListener("click", () => {
  startOver();
  showQuestion(0);
});
byId("photo-input").addEventListener("change", handlePhotoChosen);
byId("photo-consent").addEventListener("change", updateAnalyzeButton);
byId("photo-analyze").addEventListener("click", analyzePhoto);
byId("next-btn").addEventListener("click", handleNext);
byId("back-btn").addEventListener("click", handleBack);
byId("restart-btn").addEventListener("click", () => {
  startOver();
  showScreen("intro");
});
byId("weather-btn").addEventListener("click", handleWeather);
byId("locate-btn").addEventListener("click", handleLocate);
byId("city-input").addEventListener("keydown", (e) => { if (e.key === "Enter") handleWeather(); });
byId("print-btn").addEventListener("click", () => window.print());
byId("share-btn").addEventListener("click", handleShare);
byId("edit-btn").addEventListener("click", () => showQuestion(lastQuestionIndex));
byId("lang-mk").addEventListener("click", () => setLanguage("mk"));
byId("lang-en").addEventListener("click", () => setLanguage("en"));
byId("theme-btn").addEventListener("click", toggleTheme);

// ---------- Start ----------
(function init() {
  let savedLang = null;
  try { savedLang = localStorage.getItem("pp-lang"); } catch (error) { /* ignore */ }
  currentLang = savedLang === "en" ? "en" : "mk";
  applyLanguage();
  setupMapLink();
  // Check the routine logic in the Console (should say 14 of 14 tests passed)
  runTests(getRoutine);
})();
