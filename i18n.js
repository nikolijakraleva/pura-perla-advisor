// Translations (MK is the default, EN is the second language).
// The client's questions.js is NOT edited: its English texts are in QUESTION_EN below.

let currentLang = "mk";

const STRINGS = {
  mk: {
    docTitle: "Pura Perla – Советник за нега на кожата",
    navFace: "Лице", navBody: "Тело", navHair: "Коса", navMotherBaby: "Мајка + Бебе",
    navForHim: "За Него", navSoaps: "Сапуни", navPerfumes: "Парфеми", navPromo: "Промоции",
    themeToDark: "Префрли на темен режим", themeToLight: "Префрли на светол режим",
    introTitle: "Која нега е вистинска за вашата кожа?",
    introLead: "Одговорете на неколку кратки прашања и добијте рутина од природни, рачно изработени производи на Pura Perla.",
    startBtn: "Започнете", photoOpenBtn: "Увези фотографија (AI)",
    back: "Назад", next: "Следно", finish: "Види ја рутината",
    progress: "Прашање {n} од {total}",
    multiHint: "Можете да изберете повеќе одговори.",
    errSingle: "Изберете еден одговор за да продолжите.",
    errMulti: "Изберете барем еден одговор за да продолжите.",
    aiBanner: "AI предложи одговори за кожата според фотографијата. Проверете ги и променете ги ако не се точни.",
    aiBadge: "Предлог од AI",
    resultEyebrow: "Вашата рутина",
    resultTitleBasic: "Основна рутина за вашата кожа",
    resultTitleCustom: "Рутина прилагодена за вас",
    resultNoteBasic: "Едноставна нега од два производи: серум и хидратантна крема.",
    resultNoteCustom: "Предложени производи за вас: {n}.",
    chipSkin: "Кожа: {v}", chipAge: "Возраст: {v}",
    cartBtn: "ВО КОШНИЧКА", moreBtn: "Повеќе на puraperla.mk",
    outOfStock: "Моментално нема на залиха",
    missingLavender: "Сапун од лаванда – наскоро во продавницата",
    whyEyebrow: "Зошто оваа рутина?",
    whyNormal: "Избравте нормална кожа. За неа Pura Perla ја препорачува основната рутина.",
    whyCustom: "Рутината е избрана според овие ваши одговори:",
    flag_oily: "масна кожа", flag_dry: "сува кожа", flag_tight: "затегнатост по миење на лицето",
    flag_sensitive: "чувствителна кожа", flag_pores: "проширени пори", flag_peeling: "сувост и лупење",
    flag_spots: "пигментациски дамки или дамки од стари акни", flag_blackheads: "затнати пори и црнки",
    flag_acneRed: "црвени, воспалени акни", flag_acneWhiteOrNone: "бели акни или без акни", flag_anyAcne: "акни",
    flag_under14: "возраст под 14 години", flag_over20: "возраст над 20 години",
    flag_shortRoutine: "рутина од 2–3 минути", flag_longRoutine: "ритуал од 10 минути или повеќе",
    roleCleanse: "Чистење", rolePeel: "Пилинг", roleSerum: "Серум", roleHydration: "Хидратација", roleMask: "Маска",
    disclaimer: "Овој советник дава општи предлози за нега, не медицински совет. За проблеми со кожата, консултирајте дерматолог.",
    printBtn: "Испечати", shareBtn: "Сподели ја рутината", editBtn: "Промени одговори", restartBtn: "Почни одново",
    shareTitle: "Pura Perla рутина", shareHeading: "Моја Pura Perla рутина:",
    shareCopied: "Рутината е копирана. Залепете ја каде сакате.",
    shareFailed: "Споделувањето не успеа. Користете го копчето „Испечати“.",
    weatherEyebrow: "Совет за денес", weatherTitle: "Времето и вашата кожа",
    cityPlaceholder: "Вашиот град, на пр. Скопје", cityAria: "Град",
    weatherBtn: "Прикажи", locateBtn: "Користи ја мојата локација",
    wLoading: "Се вчитува...", wNeedCity: "Внесете име на град.",
    wNotFound: "Градот не е пронајден. Обидете се со друго име.",
    wNoGeo: "Не можевме да ја добиеме вашата локација. Внесете го градот рачно.",
    wFallback: "Не можевме да ги вчитаме живите податоци. Прикажани се примерок-податоци.",
    wSample: " (примерок-податоци)", wHumidity: "Влажност {v}%", wWind: "Ветер {v} км/ч", wUv: "УВ {v} ({level})",
    locationYou: "Вашата локација",
    uvLow: "низок", uvMid: "умерен", uvHigh: "висок", uvVeryHigh: "многу висок",
    weekdays: ["Нед", "Пон", "Вто", "Сре", "Чет", "Пет", "Саб"],
    tipUv: "УВ индексот денес е {level}. Не заборавајте крема со SPF пред излегување.",
    tipSpf: "Денес е добар ден да се навикнете на SPF секое утро.",
    tipCold: "Студено е. Хидратантната крема нанесете ја веднаш по миење.",
    tipColdSeason: "Вашата кожа се суши во зима, па денес не го прескокнувајте серумот.",
    tipHot: "Топло е. Доволен е тенок слој нега, а лицето измијте го нежно навечер.",
    tipHotSeason: "Вашата кожа станува помасна во лето, па изберете полесна нега.",
    tipWind: "Ветровито е. Заштитете го лицето со шал или качулка.",
    tipWindSeason: "Вашата кожа лесно се иритира од ветер, па нанесете хидратантна крема пред излегување.",
    tipDry: "Воздухот е сув. Хидратирајте ја кожата утре и навечер.",
    tipMild: "Времето е умерено. Држете се до вашата рутина.",
    photoEyebrow: "AI анализа",
    photoTitle: "Анализа на фотографија",
    photoLead: "Прикачете фотографија од вашето лице при природна светлина, без шминка. AI ќе предложи одговори за типот на кожа, проблемите, црнките и акните. Вие ги проверувате и ги менувате, а за останатите прашања одговарате сами. Не прикачувајте фотографии од други лица.",
    photoConsent: "Имам 18 или повеќе години и се согласувам фотографијата да се испрати до AI услуга само за оваа анализа. Овој сајт не ја чува.",
    photoNote: "Ова е општ предлог, не медицинска дијагноза. Податоците вградени во сликата (како локација) се отстрануваат пред праќањето.",
    photoChoose: "Изберете фотографија", photoAnalyze: "Анализирај", photoManual: "Одговори рачно",
    photoPreviewAlt: "Преглед на избраната фотографија",
    photoBadType: "Изберете слика (JPG, PNG или WebP).",
    photoTooBig: "Сликата е премногу голема. Изберете помала.",
    photoReadError: "Не можевме да ја прочитаме сликата. Обидете се со друга.",
    photoAnalyzing: "AI ја анализира фотографијата...",
    photoUnavailable: "AI анализата не е достапна во моментов. Одговорете на прашањата рачно.",
    photoBusy: "Премногу барања. Обидете се повторно за малку.",
    photoNoSkin: "Не можевме да ја анализираме фотографијата. Пробајте со појасна фотографија на лицето при природна светлина, или одговорете рачно.",
    footInfoTitle: "Информации", footAbout: "За Нас", footDelivery: "Информации за испорака",
    footPrivacy: "Политика за приватност", footTerms: "Услови и правила",
    footRefund: "Политика на поврат на средства", footCookies: "Политика за колачиња",
    footAccountTitle: "Сметка", footMyAccount: "Моја сметка", footSale: "Акција",
    footOrders: "Историја на нарачки", footContact: "Контактирајте не",
    footStoreTitle: "Информации за продавница", footAddressLabel: "Адреса на компанијата",
    footAddress: "Орце Николов 107, Дебар Маало, кај Боемска",
    footEmailLabel: "Контакт за прашања", footPhoneLabel: "Контакт на компанијата",
    footFollow: "Следете не", footCopyright: "Pura Perla © 2026. Сите права задржани."
  },
  en: {
    docTitle: "Pura Perla – Skin Care Advisor",
    navFace: "Face", navBody: "Body", navHair: "Hair", navMotherBaby: "Mother + Baby",
    navForHim: "For Him", navSoaps: "Soaps", navPerfumes: "Perfumes", navPromo: "Promotions",
    themeToDark: "Switch to dark mode", themeToLight: "Switch to light mode",
    introTitle: "Which care is right for your skin?",
    introLead: "Answer a few short questions and get a routine of natural, handmade Pura Perla products.",
    startBtn: "Get started", photoOpenBtn: "Import photo (AI)",
    back: "Back", next: "Next", finish: "See my routine",
    progress: "Question {n} of {total}",
    multiHint: "You can choose more than one answer.",
    errSingle: "Choose one answer to continue.",
    errMulti: "Choose at least one answer to continue.",
    aiBanner: "AI suggested answers about your skin from the photo. Please check them and change any that are not right.",
    aiBadge: "AI suggestion",
    resultEyebrow: "Your routine",
    resultTitleBasic: "A basic routine for your skin",
    resultTitleCustom: "A routine tailored to you",
    resultNoteBasic: "Simple care with two products: a serum and a moisturiser.",
    resultNoteCustom: "Suggested products for you: {n}.",
    chipSkin: "Skin: {v}", chipAge: "Age: {v}",
    cartBtn: "ADD TO CART", moreBtn: "More on puraperla.mk",
    outOfStock: "Currently out of stock",
    missingLavender: "Lavender soap – coming soon to the shop",
    whyEyebrow: "Why this routine?",
    whyNormal: "You chose normal skin. For it, Pura Perla recommends the basic routine.",
    whyCustom: "This routine was chosen from these answers of yours:",
    flag_oily: "oily skin", flag_dry: "dry skin", flag_tight: "tightness after washing your face",
    flag_sensitive: "sensitive skin", flag_pores: "enlarged pores", flag_peeling: "dryness and peeling",
    flag_spots: "pigmentation spots or marks from old acne", flag_blackheads: "clogged pores and blackheads",
    flag_acneRed: "red, inflamed acne", flag_acneWhiteOrNone: "white acne or no acne", flag_anyAcne: "acne",
    flag_under14: "age under 14", flag_over20: "age over 20",
    flag_shortRoutine: "a 2–3 minute routine", flag_longRoutine: "a care ritual of 10 minutes or more",
    roleCleanse: "Cleansing", rolePeel: "Peeling", roleSerum: "Serum", roleHydration: "Hydration", roleMask: "Mask",
    disclaimer: "This advisor gives general care suggestions, not medical advice. For skin problems, consult a dermatologist.",
    printBtn: "Print", shareBtn: "Share my routine", editBtn: "Change answers", restartBtn: "Start over",
    shareTitle: "Pura Perla routine", shareHeading: "My Pura Perla routine:",
    shareCopied: "Routine copied. Paste it wherever you like.",
    shareFailed: "Sharing failed. Use the “Print” button instead.",
    weatherEyebrow: "Tip for today", weatherTitle: "The weather and your skin",
    cityPlaceholder: "Your city, e.g. Skopje", cityAria: "City",
    weatherBtn: "Show", locateBtn: "Use my location",
    wLoading: "Loading...", wNeedCity: "Enter a city name.",
    wNotFound: "City not found. Try another name.",
    wNoGeo: "We could not get your location. Enter your city manually.",
    wFallback: "We could not load live data. Sample data is shown.",
    wSample: " (sample data)", wHumidity: "Humidity {v}%", wWind: "Wind {v} km/h", wUv: "UV {v} ({level})",
    locationYou: "Your location",
    uvLow: "low", uvMid: "moderate", uvHigh: "high", uvVeryHigh: "very high",
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    tipUv: "The UV index today is {level}. Don't forget SPF cream before going out.",
    tipSpf: "Today is a good day to start using SPF every morning.",
    tipCold: "It's cold. Apply your moisturiser right after washing.",
    tipColdSeason: "Your skin dries out in winter, so don't skip your serum today.",
    tipHot: "It's hot. A thin layer of care is enough, and wash your face gently in the evening.",
    tipHotSeason: "Your skin gets oilier in summer, so choose lighter care.",
    tipWind: "It's windy. Protect your face with a scarf or hood.",
    tipWindSeason: "Your skin is easily irritated by wind, so apply moisturiser before going out.",
    tipDry: "The air is dry. Hydrate your skin morning and evening.",
    tipMild: "The weather is mild. Stick to your routine.",
    photoEyebrow: "AI analysis",
    photoTitle: "Photo analysis",
    photoLead: "Upload a photo of your face in natural light, without make-up. AI will suggest answers about your skin type, concerns, blackheads and acne. You check and change them, and you answer the other questions yourself. Do not upload photos of other people.",
    photoConsent: "I am 18 or older and I agree that the photo is sent to an AI service only for this analysis. This website does not store it.",
    photoNote: "This is a general suggestion, not a medical diagnosis. Data embedded in the image (such as location) is removed before sending.",
    photoChoose: "Choose a photo", photoAnalyze: "Analyse", photoManual: "Answer manually",
    photoPreviewAlt: "Preview of the chosen photo",
    photoBadType: "Choose an image (JPG, PNG or WebP).",
    photoTooBig: "The image is too large. Choose a smaller one.",
    photoReadError: "We could not read the image. Try another one.",
    photoAnalyzing: "AI is analysing the photo...",
    photoUnavailable: "AI analysis is not available right now. Please answer the questions manually.",
    photoBusy: "Too many requests. Try again in a moment.",
    photoNoSkin: "We could not analyse the photo. Try a clearer photo of your face in natural light, or answer manually.",
    footInfoTitle: "Information", footAbout: "About Us", footDelivery: "Delivery information",
    footPrivacy: "Privacy policy", footTerms: "Terms and conditions",
    footRefund: "Refund policy", footCookies: "Cookie policy",
    footAccountTitle: "Account", footMyAccount: "My account", footSale: "Sale",
    footOrders: "Order history", footContact: "Contact us",
    footStoreTitle: "Store information", footAddressLabel: "Company address",
    footAddress: "Orce Nikolov 107, Debar Maalo, near Boemska",
    footEmailLabel: "Contact for questions", footPhoneLabel: "Company contact",
    footFollow: "Follow us", footCopyright: "Pura Perla © 2026. All rights reserved."
  }
};

// Returns the text for a key in the current language (falls back to Macedonian)
function t(key, vars) {
  let text = (STRINGS[currentLang] || {})[key];
  if (text === undefined) text = STRINGS.mk[key];
  if (text === undefined) return key;
  if (vars) {
    Object.keys(vars).forEach((name) => {
      text = text.split("{" + name + "}").join(vars[name]);
    });
  }
  return text;
}

// ---- English version of the client's questionnaire (keys = ids and values from questions.js) ----
const GROUP_EN = {
  "За вас": "About you",
  "Запознај ја својата кожа": "Get to know your skin",
  "Што најмногу ве загрижува кај вашата кожа?": "What concerns you most about your skin?",
  "Хидратација и заштита": "Hydration and protection",
  "Возраст и цели на негата": "Age and care goals",
  "Вашите навики за нега": "Your care habits"
};

const QUESTION_EN = {
  gender: { text: "What is your gender?", options: { female: "Female", male: "Male", other: "Prefer not to say" } },
  age: { text: "Which age group do you belong to?", options: {
    "under-14": "Under 14.", "14-20": "14–20 years.", "20-29": "20–29 years.", "30-39": "30–39 years.",
    "40-49": "40–49 years.", "50-59": "50–59 years.", "60-plus": "Over 60 years." } },
  skinType: { text: "How would you describe your skin type?", options: {
    normal: "Normal – neither too dry nor too oily.",
    dry: "Dry – I often feel tightness and a lack of hydration.",
    oily: "Oily – my skin gets shiny quickly and produces more sebum.",
    combination: "Combination – oily T-zone, normal or dry cheeks.",
    unsure: "I'm not sure." } },
  afterWash: { text: "How does your skin feel after washing your face?", options: {
    tight: "Tight and dry.", comfortable: "Soft and comfortable.", oily: "It quickly becomes oily.",
    "partly-tight": "I feel tightness in some areas and normal in others." } },
  sensitivity: { text: "How would you describe your skin's sensitivity?", options: {
    "not-sensitive": "Not sensitive, it tolerates products well.",
    sometimes: "It sometimes reacts to new products.",
    often: "I often have redness, stinging or irritation.",
    very: "Very sensitive, I'm careful about what I apply." } },
  problems: { text: "What are your main skin concerns?", options: {
    acne: "Acne and blemishes.", pores: "Enlarged pores.", sebum: "Excess sebum.", dehydrated: "Dehydrated skin.",
    "dry-peeling": "Dryness and peeling.", redness: "Redness and sensitivity.", "pigment-spots": "Pigmentation spots.",
    "fine-lines": "Fine lines and wrinkles.", dull: "Lack of radiance and a tired look.", "acne-marks": "Marks from old acne." } },
  goal: { text: "What would you most like to improve about your skin?", options: {
    hydrated: "Better hydration.", "fewer-blemishes": "Fewer blemishes.", "less-oily": "Less oiliness.",
    smoother: "Smoother and more elastic skin.", "even-tone": "A more even skin tone.", fresher: "A fresher, more radiant look." } },
  blackheads: { text: "Do you have clogged pores and blackheads?", options: {
    "very-often": "Yes, very often.", sometimes: "Occasionally.", "t-zone": "Only in the T-zone.", no: "No, I don't have this problem." } },
  acne: { text: "If you have acne", options: {
    red: "Red, irritated and painful", white: "White and not inflamed", none: "I don't have acne" } },
  dehydration: { text: "Do you feel your skin is dehydrated?", options: {
    constantly: "Yes, almost constantly.", winter: "Occasionally, especially in winter.",
    "after-washing": "Only after washing my face.", no: "No." } },
  seasons: { text: "How does your skin react to weather changes?", options: {
    "dry-winter": "It dries out in winter.", "oily-summer": "It becomes oilier in summer.",
    irritated: "It is easily irritated by wind and cold.", "no-change": "I notice no significant changes." } },
  spf: { text: "Do you use SPF cream every day?", options: {
    daily: "Yes, every day.", "sun-only": "Only when I'm exposed to the sun.", sometimes: "Occasionally.", never: "I don't use it." } },
  priority: { text: "What is your main priority in skin care?", options: {
    prevention: "Prevention and keeping skin healthy.", hydration: "Hydration and strengthening the skin barrier.",
    "acne-control": "Controlling acne and blemishes.", "anti-age": "Anti-ageing care.",
    brightening: "Brightening and evening out skin tone.", calming: "Calming sensitive skin." } },
  currentRoutine: { text: "How many steps do you currently use in your facial care?", options: {
    "wash-only": "Only washing my face.", "wash-cream": "Washing and a moisturiser.",
    "wash-serum-cream": "Washing, a serum and a cream.", "full-routine": "A complete morning and evening routine." } },
  texture: { text: "What product texture do you prefer?", options: {
    "light-gel": "Light, watery textures and gels.", "silky-serum": "Silky serums and light emulsions.",
    "rich-cream": "Rich creams and nourishing balms.", "no-preference": "No particular preference." } },
  routineTime: { text: "How much time do you want to spend on daily care?", options: {
    "2-3-min": "2–3 minutes – I want a simple routine.", "5-min": "5 minutes – a few carefully chosen products.",
    "10-min": "10 minutes or more – I enjoy the care ritual." } }
};

const COLLECTION_EN = {
  "Лице": "Face", "Тело": "Body", "Коса": "Hair", "Мајка + Бебе": "Mother + Baby",
  "За Него": "For Him", "Сапуни": "Soaps", "Парфеми": "Perfumes", "Промоции": "Promotions"
};
