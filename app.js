// Pura Perla – Clean Skin Ritual Advisor
// Data comes from products.js, questions.js, rules.js (client data, not edited).

// ---------- State ----------
let answers = {};          // all answers, e.g. { skinType: "oily", problems: ["pores"] }
let currentIndex = 0;      // index of the current question in QUESTIONS
let lastQuestionIndex = 0; // where "Промени одговори" goes back to

// Macedonian text for products the shop does not sell yet (see "missing" in rules.js)
const MISSING_LABELS = {
  "Lavender soap (not on the shop yet)": "Сапун од лаванда – наскоро во продавницата"
};

// Plain-language names of the flags, used in "Зошто оваа рутина?"
const FLAG_LABELS = {
  oily: "масна кожа",
  dry: "сува кожа",
  tight: "затегнатост по миење на лицето",
  sensitive: "чувствителна кожа",
  pores: "проширени пори",
  peeling: "сувост и лупење",
  spots: "пигментациски дамки или дамки од стари акни",
  blackheads: "затнати пори и црнки",
  acneRed: "црвени, воспалени акни",
  acneWhiteOrNone: "бели акни или без акни",
  anyAcne: "акни",
  under14: "возраст под 14 години",
  over20: "возраст над 20 години",
  shortRoutine: "рутина од 2–3 минути",
  longRoutine: "ритуал од 10 минути или повеќе"
};

// ---------- Small helpers ----------
const byId = (id) => document.getElementById(id);

// Creates an element with optional class and text (text is always set with textContent)
function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function showScreen(name) {
  byId("intro").hidden = name !== "intro";
  byId("question-screen").hidden = name !== "question";
  byId("result-screen").hidden = name !== "result";
  window.scrollTo({ top: 0, behavior: "smooth" });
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
  if (name.includes("САПУН") || name.includes("ОТСТРАНУВАЧ")) return "Чистење";
  if (name.includes("ПИЛИНГ")) return "Пилинг";
  if (name.includes("SERUM")) return "Серум";
  if (name.includes("MOISTURIZER")) return "Хидратација";
  if (name.includes("МАСКА")) return "Маска";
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
    byId("why-intro").textContent = "Избравте нормална кожа. За неа Pura Perla ја препорачува основната рутина.";
    return;
  }
  byId("why-intro").textContent = "Рутината е избрана според овие ваши одговори:";
  routine.needs.forEach((flag) => {
    byId("why-list").appendChild(makeEl("li", "", FLAG_LABELS[flag] || flag));
  });
}

// ---------- Question screens ----------

function showQuestion(index) {
  currentIndex = index;
  const q = QUESTIONS[index];
  const saved = answers[q.id];

  byId("progress-text").textContent = `Прашање ${index + 1} од ${QUESTIONS.length}`;
  byId("progress-fill").style.width = `${((index + 1) / QUESTIONS.length) * 100}%`;
  byId("question-group").textContent = q.group;
  byId("question-text").textContent = q.text;
  byId("question-hint").textContent = q.multiple ? "Можете да изберете повеќе одговори." : "";
  byId("error-msg").hidden = true;
  byId("back-btn").hidden = index === 0;
  byId("next-btn").textContent = index === QUESTIONS.length - 1 ? "Види ја рутината" : "Следно";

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
    label.append(input, makeEl("span", "", opt.label));
    box.appendChild(label);
  });
  refreshSelected();
  showScreen("question");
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

function handleNext() {
  const q = QUESTIONS[currentIndex];
  const value = readSelection();
  const empty = q.multiple ? value.length === 0 : value === undefined;
  if (empty) {
    const msg = byId("error-msg");
    msg.textContent = q.multiple ? "Изберете барем еден одговор за да продолжите." : "Изберете еден одговор за да продолжите.";
    msg.hidden = false;
    return;
  }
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

// Finds the label of an answer value, e.g. "oily" -> "Масна – ..."
function labelFor(questionId, value) {
  const q = QUESTIONS.find((item) => item.id === questionId);
  const opt = q && q.options.find((o) => o.value === value);
  return opt ? opt.label.split(" – ")[0].replace(/\.$/, "") : null;
}

function buildProfile() {
  const box = byId("profile");
  box.textContent = "";
  const skin = labelFor("skinType", answers.skinType);
  const age = labelFor("age", answers.age);
  [skin && "Кожа: " + skin, age && "Возраст: " + age].filter(Boolean).forEach((text) => {
    box.appendChild(makeEl("span", "chip", text));
  });
}

// Builds one product card (image, name, collection, buttons)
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
  body.appendChild(makeEl("p", "product-meta", `${product.collection} · ${product.size}`));

  const actions = makeEl("div", "product-actions");
  if (!product.inStock) {
    body.appendChild(makeEl("span", "stock-label", "Моментално нема на залиха"));
  }
  // No prices are shown. The button opens the product page, where the customer adds it to the shop cart.
  const cartBtn = makeEl("a", "btn btn-primary" + (product.inStock ? "" : " disabled"), "ВО КОШНИЧКА");
  cartBtn.href = product.url;
  cartBtn.target = "_blank";
  cartBtn.rel = "noopener";
  const infoBtn = makeEl("a", "btn btn-secondary", "Повеќе на puraperla.mk");
  infoBtn.href = product.url;
  infoBtn.target = "_blank";
  infoBtn.rel = "noopener";
  actions.append(cartBtn, infoBtn);
  body.appendChild(actions);

  card.appendChild(body);
  return card;
}

function showResult() {
  const routine = getRoutine(answers);
  const isBasic = routine.id === "basic";

  byId("result-title").textContent = isBasic ? "Основна рутина за вашата кожа" : "Рутина прилагодена за вас";
  byId("result-note").textContent = isBasic
    ? "Едноставна нега од два производи: серум и хидратантна крема."
    : `Предложени производи за вас: ${routine.products.length}.`;
  buildProfile();

  const list = byId("product-list");
  list.textContent = "";
  routine.products.forEach((id, i) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (product) list.appendChild(buildProductCard(product, i + 1));
  });

  const missingBox = byId("missing-note");
  if (routine.missing && routine.missing.length > 0) {
    missingBox.textContent = routine.missing.map((m) => MISSING_LABELS[m] || m).join(" · ");
    missingBox.hidden = false;
  } else {
    missingBox.hidden = true;
  }
  buildWhy(routine);
  resetWeather();
  byId("share-status").textContent = "";
  showScreen("result");
}

// ---------- Extra: skin-weather tip (Open-Meteo, no API key) ----------

const WEEKDAYS = ["Нед", "Пон", "Вто", "Сре", "Чет", "Пет", "Саб"];

// Gets today's weather and a 3-day forecast for coordinates
async function fetchForecast(latitude, longitude, cityName) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    "&current=temperature_2m,relative_humidity_2m,wind_speed_10m" +
    "&daily=uv_index_max,temperature_2m_max,temperature_2m_min&forecast_days=3&timezone=auto";
  const response = await fetch(url);
  if (!response.ok) throw new Error("Forecast failed");
  const data = await response.json();
  const days = data.daily.time.map((date, i) => ({
    weekday: WEEKDAYS[new Date(date).getUTCDay()],
    max: Math.round(data.daily.temperature_2m_max[i]),
    min: Math.round(data.daily.temperature_2m_min[i]),
    uv: Math.round(data.daily.uv_index_max[i] * 10) / 10
  }));
  return {
    city: cityName,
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
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=mk`;
  const geoResponse = await fetch(geoUrl);
  if (!geoResponse.ok) throw new Error("Geocoding failed");
  const geo = await geoResponse.json();
  if (!geo.results || geo.results.length === 0) throw new Error("NOT_FOUND");
  const place = geo.results[0];
  return fetchForecast(place.latitude, place.longitude, place.name);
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
  if (uv < 3) return "низок";
  if (uv < 6) return "умерен";
  if (uv < 8) return "висок";
  return "многу висок";
}

// Our own if / else rules: general care tips from the weather and the answers (not medical advice)
function getSkinWeatherTips(weather, answers) {
  const tips = [];
  if (weather.uvIndexMax >= 3) {
    tips.push(`УВ индексот денес е ${getUvLevel(weather.uvIndexMax)}. Не заборавајте крема со SPF пред излегување.`);
    if (answers.spf === "never" || answers.spf === "sometimes") {
      tips.push("Денес е добар ден да се навикнете на SPF секое утро.");
    }
  }
  if (weather.temperature <= 5) {
    tips.push("Студено е. Хидратантната крема нанесете ја веднаш по миење.");
    if (answers.seasons === "dry-winter") {
      tips.push("Вашата кожа се суши во зима, па денес не го прескокнувајте серумот.");
    }
  } else if (weather.temperature >= 28) {
    tips.push("Топло е. Доволен е тенок слој нега, а лицето измијте го нежно навечер.");
    if (answers.seasons === "oily-summer") {
      tips.push("Вашата кожа станува помасна во лето, па изберете полесна нега.");
    }
  }
  if (weather.windSpeed !== undefined && weather.windSpeed >= 25) {
    tips.push("Ветровито е. Заштитете го лицето со шал или качулка.");
    if (answers.seasons === "irritated") {
      tips.push("Вашата кожа лесно се иритира од ветер, па нанесете хидратантна крема пред излегување.");
    }
  }
  if (weather.humidity <= 40) {
    tips.push("Воздухот е сув. Хидратирајте ја кожата утре и навечер.");
  }
  if (tips.length === 0) {
    tips.push("Времето е умерено. Држете се до вашата рутина.");
  }
  return tips;
}

function resetWeather() {
  byId("weather-status").textContent = "";
  ["weather-summary", "weather-stats", "weather-tips", "weather-days"].forEach((id) => {
    byId(id).hidden = true;
  });
}

// Shows the summary, small stat chips, the tips and the 3-day forecast
function showWeather(weather) {
  const note = weather.isSample ? " (примерок-податоци)" : "";
  byId("weather-summary").textContent = `${weather.city}${note}`;
  byId("weather-summary").hidden = false;

  const stats = byId("weather-stats");
  stats.textContent = "";
  const items = [`${weather.temperature}°C`, `Влажност ${weather.humidity}%`];
  if (weather.windSpeed !== undefined) items.push(`Ветер ${weather.windSpeed} км/ч`);
  items.push(`УВ ${weather.uvIndexMax} (${getUvLevel(weather.uvIndexMax)})`);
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
      box.appendChild(makeEl("strong", "", day.weekday));
      box.appendChild(makeEl("span", "", `${day.max}° / ${day.min}°`));
      box.appendChild(makeEl("span", "uv-small", `УВ ${day.uv}`));
      daysBox.appendChild(box);
    });
    daysBox.hidden = false;
  }
}

// Loads the weather with a loading message, error messages and the sample fallback
async function loadWeather(getWeather) {
  const status = byId("weather-status");
  const buttons = [byId("weather-btn"), byId("locate-btn")];
  resetWeather();
  status.textContent = "Се вчитува...";
  buttons.forEach((b) => { b.disabled = true; });
  try {
    showWeather(await getWeather());
    status.textContent = "";
  } catch (error) {
    if (error.message === "NOT_FOUND") {
      status.textContent = "Градот не е пронајден. Обидете се со друго име.";
    } else if (error.message === "NO_GEO") {
      status.textContent = "Не можевме да ја добиеме вашата локација. Внесете го градот рачно.";
    } else {
      status.textContent = "Не можевме да ги вчитаме живите податоци. Прикажани се примерок-податоци.";
      showWeather(SAMPLE_WEATHER);
    }
  } finally {
    buttons.forEach((b) => { b.disabled = false; });
  }
}

function handleWeather() {
  const city = byId("city-input").value.trim();
  if (city === "") {
    byId("weather-status").textContent = "Внесете име на град.";
    return;
  }
  loadWeather(() => fetchWeather(city));
}

function handleLocate() {
  loadWeather(async () => {
    const position = await getPosition();
    return fetchForecast(position.coords.latitude, position.coords.longitude, "Вашата локација");
  });
}

// ---------- Footer: address opens Apple Maps (iPhone, iPad, Mac) or Google Maps ----------
function setupMapLink() {
  const query = encodeURIComponent("Орце Николов 107, Дебар Маало, Скопје");
  const isApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  byId("map-link").href = isApple
    ? `https://maps.apple.com/?q=${query}`
    : `https://www.google.com/maps/search/?api=1&query=${query}`;
}

// ---------- Extra: print and share the routine ----------

// Plain text version of the routine (stays on the customer's device)
function buildShareText() {
  const routine = getRoutine(answers);
  const lines = ["Моја Pura Perla рутина:"];
  routine.products.forEach((id, i) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (product) lines.push(`${i + 1}. ${product.name} – ${product.url}`);
  });
  return lines.join("\n");
}

async function handleShare() {
  const status = byId("share-status");
  const text = buildShareText();
  try {
    if (navigator.share) {
      await navigator.share({ title: "Pura Perla рутина", text });
    } else {
      await navigator.clipboard.writeText(text);
      status.textContent = "Рутината е копирана. Залепете ја каде сакате.";
    }
  } catch (error) {
    status.textContent = "Споделувањето не успеа. Користете го копчето „Испечати“.";
  }
}

// ---------- Buttons ----------

function restart() {
  answers = {};
  showScreen("intro");
}

byId("start-btn").addEventListener("click", () => showQuestion(0));
byId("next-btn").addEventListener("click", handleNext);
byId("back-btn").addEventListener("click", handleBack);
byId("restart-btn").addEventListener("click", restart);
byId("weather-btn").addEventListener("click", handleWeather);
byId("locate-btn").addEventListener("click", handleLocate);
byId("city-input").addEventListener("keydown", (e) => { if (e.key === "Enter") handleWeather(); });
byId("print-btn").addEventListener("click", () => window.print());
byId("share-btn").addEventListener("click", handleShare);
byId("edit-btn").addEventListener("click", () => showQuestion(lastQuestionIndex));

setupMapLink();

// Check the routine logic in the Console (should say 14 of 14 tests passed)
runTests(getRoutine);
