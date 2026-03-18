const state = {
  mode: "login",
  lang: localStorage.getItem("lang") || "en",
  accessToken: localStorage.getItem("accessToken") || "",
  refreshToken: localStorage.getItem("refreshToken") || "",
  username: localStorage.getItem("username") || "",
  role: localStorage.getItem("role") || "farmer",
  lat: Number(localStorage.getItem("lat") || 22.7196),
  lon: Number(localStorage.getItem("lon") || 75.8577),
  locationMode: localStorage.getItem("locationMode") || "farm",
  forecastBundle: null,
  historyRows: [],
  comparisonSeries: [],
  farms: [],
  plots: [],
  selectedFarmId: Number(localStorage.getItem("selectedFarmId") || 0) || null,
  presets: {},
  autoRefreshMs: 300000,
  dropPinMode: false,
  pendingFarmModal: null,
  recoveringUi: false,
};

const APP_PAGES = new Set(["dashboard", "forecast", "map", "alerts", "insights", "assistant", "admin"]);

function currentRoutePage() {
  const path = window.location.pathname || "";
  if (!path.startsWith("/app/")) return "dashboard";
  const segment = (path.split("/")[2] || "dashboard").toLowerCase();
  return APP_PAGES.has(segment) ? segment : "dashboard";
}

function goToPage(page) {
  const safePage = APP_PAGES.has(page) ? page : "dashboard";
  window.location.href = `/app/${safePage}`;
}

const i18n = {
  en: {
    brandTagline: "Farmer Intelligence Hub",
    tabDashboard: "📊 Farm Dashboard",
    tabForecast: "🌦 Weather for Your Farm",
    tabMap: "🗺 Farm Map",
    tabAlerts: "⚠ Crop Alerts",
    tabAssistant: "💬 Chatbot",
    tabInsights: "📈 Farm Insights",
    farmSidebarToggle: "🚜 My Farms",
    farmsTitle: "🚜 My Farms",
    farmsHint: "(My farms)",
    farmSelectionLabel: "Choose Your Farm",
    farmModalTitle: "Add your farm",
    farmModalNameLabel: "Farm Name",
    farmModalCropLabel: "Crop Type",
    farmModalSizeLabel: "Farm Size (acres)",
    farmModalSaveBtn: "Save farm",
    farmModalCancelBtn: "Cancel",
    farmModalLocationPrefix: "Location",
    farmCreatePromptRequired: "Please enter farm name, crop type, and acres.",
    farmCreateFailed: "Failed to save farm. Please try again.",
    heroTitle: "Farm Climate Command Center",
    heroSubtitle: "Live intelligence for irrigation, heat stress, disease prevention, and planning.",
    metricTempTitle: "Farm Temperature",
    metricSoilTitle: "Soil Water",
    metricNdviTitle: "Crop Health",
    metricWindTitle: "Wind Speed",
    mapTitle: "🗺 Farm Map",
    ndviLegendText: "NDVI heat rings: red = low crop health, yellow = moderate, green = healthy.",
    mapGuideBubble: "Tap anywhere on map to add your farm.",
    howToUseTitle: "How to Use AgroCast",
    guideStep1: "1️⃣ Add your farm",
    guideStep2: "2️⃣ Use GPS or drop pin on map",
    guideStep3: "3️⃣ Check weather for your farm",
    guideStep4: "4️⃣ Monitor crop health from satellite",
    hearInstructionsHint: "Listen to simple steps",
    tempOutlookTitle: "🌡️ Today's Farm Weather",
    humidityRainTitle: "🌧 Rain & Air Moisture",
    hyperlocalTitle: "⏱ Next 2 Days Weather",
    statusTitle: "🌱 Crop & Weather Status",
    forecastHeaderTime: "Date/Time",
    forecastHeaderTemp: "Pred Temp",
    forecastHeaderHumidity: "Humidity",
    forecastHeaderRain: "Rain Prob",
    forecastHeaderStatus: "Field Status",
    forecastHeaderAdviceAction: "Farmer Action",
    forecastNow: "Now",
    forecastStatusGoodShort: "Good",
    forecastStatusModerateShort: "Moderate",
    forecastStatusRiskShort: "Risk",
    forecastSimpleHeading: "Weather for today and the next few hours",
    forecastCardsHint: "Simple weather view for quick farm decisions.",
    forecastChartTitle: "Forecast Trend",
    forecastTimelineTitle: "Hourly Forecast",
    forecastTableTitle: "7-Day Forecast Table",
    forecastNoData: "Weather data is not available right now",
    forecastCardRainLow: "Low",
    forecastCardRainMedium: "Medium",
    forecastCardRainHigh: "High",
    forecastCardHumidityLow: "Low",
    forecastCardHumidityMedium: "Medium",
    forecastCardHumidityHigh: "High",
    forecastStatusGood: "Good weather",
    forecastStatusModerate: "Moderate",
    forecastStatusRisk: "Risk",
    forecastAdviceLowRain: "Rain chance is low - you can continue regular field work",
    forecastAdviceHeat: "High temperature - irrigation is important",
    forecastAdviceHumidity: "Humidity is high - fungal risk may increase",
    forecastAdviceModerate: "Weather may shift - plan field activities carefully",
    forecastAdviceGood: "Weather is suitable for normal farm work",
    alertsTitle: "Risk Alerts",
    alertsHint: "Easy warnings for quick farm decisions.",
    adviceTitle: "Farmer Advice",
    adviceHint: "Read and follow these steps one by one.",
    adviceStepsTitle: "Step-by-Step Action Plan",
    alertSeverityHigh: "High Risk",
    alertSeverityMedium: "Moderate Risk",
    alertChannelLabel: "Channels",
    alertTitleFallback: "Alert",
    adviceUnavailable: "Advice is not available right now.",
    stepLabel: "Step",
    adviceQuickSummaryLabel: "Quick Summary",
    historyChartTitle: "Farm History Trend",
    comparisonChartTitle: "Farm Comparison (Temperature)",
    insightsSimpleTitle: "Simple Farm Insights",
    insightsSimpleHint: "Easy explanation of the charts for quick decisions.",
    insightNoData: "Data is not available right now",
    insightBadgeTemp: "Temp",
    insightBadgeCrop: "Crop",
    insightBadgeCompare: "Compare",
    insightBadgeDecision: "Decision",
    insightHistoryStatusGood: "🟢 Stable trend",
    insightHistoryStatusModerate: "🟡 Watch trend",
    insightHistoryStatusRisk: "🔴 Risk trend",
    insightTempNow: "Current max temp",
    insightNdviNow: "Current crop health (NDVI)",
    insightNdviGood: "Healthy",
    insightNdviModerate: "Moderate",
    insightNdviRisk: "Weak",
    insightHistoryActionGood: "Crop trend looks stable. Continue regular farm work.",
    insightHistoryActionModerate: "Conditions are changing. Monitor crop and soil daily.",
    insightHistoryActionRisk: "Heat or crop health risk is high. Take preventive action today.",
    insightCompareYourTemp: "Your farm temperature",
    insightCompareNearbyAvg: "Avg nearby farms",
    insightCompareHigher: "Your farm is hotter than nearby farms",
    insightCompareLower: "Your farm is cooler than nearby farms",
    insightCompareSimilar: "Your farm temperature is similar to nearby farms",
    insightCompareActionHigher: "Give priority to irrigation and shade-sensitive crop care.",
    insightCompareActionLower: "Maintain normal irrigation and continue monitoring.",
    insightCompareActionSimilar: "Continue regular farm operations and routine checks.",
    settingsTitle: "Alert Rules & Channels",
    settingsHelpText: "Set simple limits for your farm. If crossed, alerts can be sent to WhatsApp, SMS, or email.",
    settingsAutoHint: "Use Quick Setup to auto-fill recommended values and save in one click.",
    find: "Find",
    apply: "Apply",
    saveFarm: "➕ Add Farm",
    quickSetupAlerts: "Quick Setup",
    sendTestAlert: "Send Test Alert",
    saveSettings: "Save Settings",
    checkWeather: "🌦 Check Weather",
    useMyLocation: "📍 Use My Location",
    hearInstructionsBtn: "🔊 Hear Instructions",
    gpsHint: "(Use my location)",
    addFarmHint: "(Add farm)",
    logout: "Logout",
    profileMenuLabel: "Profile menu",
    profileRoleFarmer: "Farmer",
    profileRoleAdmin: "Admin",
    loggedOut: "Not logged in",
    login: "Login",
    signup: "Signup",
    createAccount: "Create account",
    loginNow: "Signup successful. Login now.",
    noAlerts: "No high-risk alerts right now.",
    noFarms: "No saved farms yet.",
    noHistory: "No historical trend data yet. Run forecast for this farm to build history.",
    saveOk: "Settings updated successfully.",
    saveFail: "Failed to save settings.",
    settingsQuickApplied: "Recommended alert setup saved.",
    settingsSmartApplied: "Smart setup applied from farm location and crop profile.",
    testAlertQueued: "Test alert queued. Check delivery logs in a few seconds.",
    testAlertFailed: "Failed to queue test alert.",
    farmDeleted: "Farm deleted.",
    farmSaved: "Farm saved successfully!",
    locationDetected: "Location detected!",
    weatherUpdated: "Weather data updated!",
    loadingData: "Loading data...",
    loadingFarms: "Loading farm data...",
    farmsUpdated: "Farm list updated.",
    cropHealthHealthy: "🟢 Crop Health: Healthy",
    cropHealthModerate: "🟡 Crop Health: Moderate",
    cropHealthRisk: "🔴 Crop Health: Risk",
    weatherRiskGood: "🟢 Weather Risk: Good",
    weatherRiskModerate: "🟡 Weather Risk: Moderate",
    weatherRiskHigh: "🔴 Weather Risk: High",
    hearInstructionsText: "Add your farm, allow location access, and check weather for your crops.",
    noDataText: "Data is not available right now",
    farmerTodayTitle: "🌡️ Today's Farm Condition",
    farmerRainHumidityTitle: "🌧 Rain & Humidity Summary",
    farmerCropAdviceTitle: "🌱 Farm Advice",
    weatherLabel: "Weather",
    riskLabel: "Risk",
    tempRangeLabel: "Temp",
    adviceLabel: "Advice",
    rainChanceHigh: "Chance of rain: High",
    rainChanceMedium: "Chance of rain: Medium",
    rainChanceLow: "Chance of rain: Low",
    humidityVeryMoist: "Air is very moist (fungus risk)",
    humidityMoist: "Air is moist",
    humidityDry: "Air is dry",
    adviceGoodMessage: "Weather is good - field work is possible.",
    adviceHighRainMessage: "High chance of rain - work carefully in fields.",
    adviceHeatMessage: "Temperature is high - irrigation is important.",
    adviceMedRainMessage: "Medium chance of rain - keep basic preparation.",
    adviceHighHumidityMessage: "High humidity - fungus risk may increase.",
    adviceWarmMessage: "Slightly warm weather - monitor water needs.",
    actionRiskLine: "Today may be challenging. Work carefully.",
    actionGoodLine: "Good day for regular farm work.",
    metricTempRisk: "🔴 High heat - irrigation is important",
    metricTempModerateHot: "🟡 Warm weather - avoid heavy noon work",
    metricTempModerateCold: "🟡 Cold weather - plan morning work carefully",
    metricTempGood: "🟢 Weather is suitable for field work",
    metricTempNoData: "🌡 Data is not available right now",
    metricSoilRisk: "🔴 Soil is dry - irrigation needed",
    metricSoilModerate: "🟡 Soil water is moderate",
    metricSoilGood: "🟢 Soil water is in a good range",
    metricSoilNoData: "💧 Data is not available right now",
    metricNdviRisk: "🔴 Crop health looks weak",
    metricNdviModerate: "🟡 Crop health is moderate",
    metricNdviGood: "🟢 Crop health looks good",
    metricNdviNoData: "🌱 Data is not available right now",
    metricWindRisk: "🔴 Wind is strong - avoid spraying",
    metricWindModerate: "🟡 Wind is moderate - be careful",
    metricWindGood: "🟢 Wind is normal",
    metricWindNoData: "🌬 Data is not available right now",
    useBtn: "Use",
    deleteBtn: "Delete",
    mobileNavHome: "🏠 Home",
    mobileNavFarms: "🚜 Farms",
    mobileNavMap: "🗺 Map",
    mobileNavWeather: "🌦 Weather",
    assistantTitle: "AgroCast Assistant",
    assistantSubtitle: "Ask by voice and get short farming answers in text and audio.",
    assistantListening: "Listening...",
    assistantThinking: "Thinking...",
    assistantMicDenied: "Microphone access denied. Allow mic access or type your question.",
    assistantMicUnsupported: "Voice recording is not supported on this browser. Use text input.",
    assistantEmpty: "Please ask a question first.",
    assistantError: "Could not process your request. Please try again.",
  },
  hi: {
    brandTagline: "किसान इंटेलिजेंस हब",
    tabDashboard: "📊 फार्म डैशबोर्ड",
    tabForecast: "🌦 आपके खेत का मौसम",
    tabMap: "🗺 फार्म मैप",
    tabAlerts: "⚠ फसल अलर्ट",
    tabAssistant: "💬 चैटबॉट",
    tabInsights: "📈 फार्म इनसाइट्स",
    farmSidebarToggle: "🚜 मेरे खेत",
    farmsTitle: "🚜 मेरे खेत",
    farmsHint: "(मेरे खेत)",
    farmSelectionLabel: "अपना खेत चुनें",
    farmModalTitle: "अपना खेत जोड़ें",
    farmModalNameLabel: "खेत का नाम",
    farmModalCropLabel: "फसल का प्रकार",
    farmModalSizeLabel: "खेत का आकार (एकड़)",
    farmModalSaveBtn: "खेत सेव करें",
    farmModalCancelBtn: "रद्द करें",
    farmModalLocationPrefix: "लोकेशन",
    farmCreatePromptRequired: "कृपया खेत का नाम, फसल और एकड़ भरें।",
    farmCreateFailed: "खेत सेव नहीं हो सका। कृपया फिर से कोशिश करें।",
    heroTitle: "फार्म जलवायु कमांड सेंटर",
    heroSubtitle: "सिंचाई, हीट स्ट्रेस, रोग रोकथाम और योजना के लिए लाइव जानकारी।",
    metricTempTitle: "खेत का तापमान",
    metricSoilTitle: "मिट्टी का पानी",
    metricNdviTitle: "फसल स्वास्थ्य",
    metricWindTitle: "हवा की गति",
    mapTitle: "🗺 फार्म मैप",
    ndviLegendText: "NDVI रिंग: लाल = कम स्वास्थ्य, पीला = मध्यम, हरा = अच्छा।",
    mapGuideBubble: "खेत जोड़ने के लिए मैप पर टैप करें।",
    howToUseTitle: "AgroCast कैसे चलाएं",
    guideStep1: "1️⃣ अपना खेत जोड़ें",
    guideStep2: "2️⃣ GPS चलाएं या मैप पर पिन रखें",
    guideStep3: "3️⃣ अपने खेत का मौसम देखें",
    guideStep4: "4️⃣ सैटेलाइट से फसल स्वास्थ्य देखें",
    hearInstructionsHint: "कदम सुनें और आसानी से शुरू करें",
    tempOutlookTitle: "🌡️ आज का मौसम",
    humidityRainTitle: "🌧 बारिश और नमी",
    hyperlocalTitle: "⏱ अगले 2 दिन का मौसम",
    statusTitle: "🌱 फसल और मौसम स्थिति",
    forecastHeaderTime: "दिनांक/समय",
    forecastHeaderTemp: "अनुमानित तापमान",
    forecastHeaderHumidity: "आर्द्रता",
    forecastHeaderRain: "वर्षा संभावना",
    forecastHeaderStatus: "खेत स्थिति",
    forecastHeaderAdviceAction: "किसान कार्रवाई",
    forecastNow: "अभी",
    forecastStatusGoodShort: "अच्छा",
    forecastStatusModerateShort: "मध्यम",
    forecastStatusRiskShort: "जोखिम",
    forecastSimpleHeading: "आज और अगले कुछ घंटों का मौसम",
    forecastCardsHint: "खेत के त्वरित निर्णय के लिए सरल मौसम दृश्य।",
    forecastChartTitle: "पूर्वानुमान ट्रेंड",
    forecastTimelineTitle: "घंटेवार पूर्वानुमान",
    forecastTableTitle: "7-दिन का पूर्वानुमान तालिका",
    forecastNoData: "मौसम डेटा अभी उपलब्ध नहीं है",
    forecastCardRainLow: "कम",
    forecastCardRainMedium: "मध्यम",
    forecastCardRainHigh: "अधिक",
    forecastCardHumidityLow: "कम",
    forecastCardHumidityMedium: "मध्यम",
    forecastCardHumidityHigh: "अधिक",
    forecastStatusGood: "मौसम अच्छा",
    forecastStatusModerate: "मध्यम",
    forecastStatusRisk: "जोखिम",
    forecastAdviceLowRain: "बारिश की संभावना कम है - खेती का काम कर सकते हैं",
    forecastAdviceHeat: "गर्मी ज्यादा है - पानी देना जरूरी है",
    forecastAdviceHumidity: "नमी ज्यादा है - फंगल जोखिम हो सकता है",
    forecastAdviceModerate: "मौसम बदल सकता है - काम योजना से करें",
    forecastAdviceGood: "मौसम ठीक है - सामान्य खेती का काम करें",
    alertsTitle: "जोखिम अलर्ट",
    alertsHint: "तेजी से खेत निर्णय लेने के लिए सरल चेतावनी।",
    adviceTitle: "किसान सलाह",
    adviceHint: "इन चरणों को एक-एक करके पढ़ें और करें।",
    adviceStepsTitle: "चरण-दर-चरण कार्य योजना",
    alertSeverityHigh: "उच्च जोखिम",
    alertSeverityMedium: "मध्यम जोखिम",
    alertChannelLabel: "चैनल",
    alertTitleFallback: "अलर्ट",
    adviceUnavailable: "अभी सलाह उपलब्ध नहीं है।",
    stepLabel: "चरण",
    adviceQuickSummaryLabel: "त्वरित सारांश",
    historyChartTitle: "फार्म इतिहास ट्रेंड",
    comparisonChartTitle: "फार्म तुलना (तापमान)",
    insightsSimpleTitle: "सरल फार्म इनसाइट्स",
    insightsSimpleHint: "तेजी से निर्णय के लिए चार्ट की आसान व्याख्या।",
    insightNoData: "अभी डेटा उपलब्ध नहीं है",
    insightBadgeTemp: "तापमान",
    insightBadgeCrop: "फसल",
    insightBadgeCompare: "तुलना",
    insightBadgeDecision: "निर्णय",
    insightHistoryStatusGood: "🟢 स्थिति स्थिर",
    insightHistoryStatusModerate: "🟡 स्थिति पर नजर रखें",
    insightHistoryStatusRisk: "🔴 जोखिम संकेत",
    insightTempNow: "वर्तमान अधिकतम तापमान",
    insightNdviNow: "वर्तमान फसल स्वास्थ्य (NDVI)",
    insightNdviGood: "अच्छा",
    insightNdviModerate: "मध्यम",
    insightNdviRisk: "कमज़ोर",
    insightHistoryActionGood: "फसल ट्रेंड स्थिर है। नियमित खेत कार्य जारी रखें।",
    insightHistoryActionModerate: "स्थिति बदल रही है। फसल और मिट्टी की रोज निगरानी करें।",
    insightHistoryActionRisk: "गर्मी या फसल स्वास्थ्य का जोखिम अधिक है। आज ही सावधानी रखें।",
    insightCompareYourTemp: "आपके खेत का तापमान",
    insightCompareNearbyAvg: "आसपास के खेतों का औसत",
    insightCompareHigher: "आपका खेत आसपास के खेतों से ज्यादा गर्म है",
    insightCompareLower: "आपका खेत आसपास के खेतों से ठंडा है",
    insightCompareSimilar: "आपके खेत का तापमान आसपास के खेतों जैसा है",
    insightCompareActionHigher: "सिंचाई और गर्मी-संवेदनशील फसलों की देखभाल को प्राथमिकता दें।",
    insightCompareActionLower: "सामान्य सिंचाई रखें और नियमित निगरानी जारी रखें।",
    insightCompareActionSimilar: "नियमित खेत कार्य और सामान्य जांच जारी रखें।",
    settingsTitle: "अलर्ट नियम और चैनल",
    settingsHelpText: "अपने फार्म के लिए सरल सीमा तय करें। सीमा पार होने पर WhatsApp, SMS या ईमेल पर अलर्ट भेजे जा सकते हैं।",
    settingsAutoHint: "क्विक सेटअप दबाकर सुझाए गए मान एक क्लिक में सेव करें।",
    find: "खोजें",
    apply: "लागू करें",
    saveFarm: "➕ खेत जोड़ें",
    quickSetupAlerts: "क्विक सेटअप",
    sendTestAlert: "टेस्ट अलर्ट भेजें",
    saveSettings: "सेटिंग सेव करें",
    checkWeather: "🌦 मौसम देखें",
    useMyLocation: "📍 मेरी लोकेशन",
    hearInstructionsBtn: "🔊 निर्देश सुनें",
    gpsHint: "(मेरी लोकेशन इस्तेमाल करें)",
    addFarmHint: "(खेत जोड़ें)",
    logout: "लॉगआउट",
    profileMenuLabel: "प्रोफाइल मेनू",
    profileRoleFarmer: "किसान",
    profileRoleAdmin: "एडमिन",
    loggedOut: "लॉगिन नहीं है",
    login: "लॉगिन",
    signup: "साइनअप",
    createAccount: "अकाउंट बनाएं",
    loginNow: "साइनअप सफल। अब लॉगिन करें।",
    noAlerts: "अभी कोई उच्च जोखिम अलर्ट नहीं है।",
    noFarms: "अभी कोई फार्म सेव नहीं है।",
    noHistory: "अभी इतिहास डेटा नहीं है। इस फार्म के लिए पूर्वानुमान चलाएं।",
    saveOk: "सेटिंग सफलतापूर्वक सेव हुई।",
    saveFail: "सेटिंग सेव नहीं हो सकी।",
    settingsQuickApplied: "सुझाया गया अलर्ट सेटअप सेव हो गया।",
    settingsSmartApplied: "फार्म लोकेशन और फसल प्रोफाइल के आधार पर स्मार्ट सेटअप लागू किया गया।",
    testAlertQueued: "टेस्ट अलर्ट कतार में डाल दिया गया है। कुछ सेकंड बाद डिलीवरी लॉग देखें।",
    testAlertFailed: "टेस्ट अलर्ट कतार में नहीं जा सका।",
    farmDeleted: "फार्म हटाया गया।",
    farmSaved: "खेत सफलतापूर्वक सेव हुआ!",
    locationDetected: "लोकेशन मिल गई!",
    weatherUpdated: "मौसम डेटा अपडेट हो गया!",
    loadingData: "डेटा लोड हो रहा है...",
    loadingFarms: "खेत सूची लोड हो रही है...",
    farmsUpdated: "खेत सूची अपडेट हो गई।",
    cropHealthHealthy: "🟢 फसल स्वास्थ्य: अच्छा",
    cropHealthModerate: "🟡 फसल स्वास्थ्य: मध्यम",
    cropHealthRisk: "🔴 फसल स्वास्थ्य: जोखिम",
    weatherRiskGood: "🟢 मौसम जोखिम: कम",
    weatherRiskModerate: "🟡 मौसम जोखिम: मध्यम",
    weatherRiskHigh: "🔴 मौसम जोखिम: अधिक",
    hearInstructionsText: "अपना खेत जोड़ें, लोकेशन अनुमति दें, और अपनी फसल का मौसम देखें।",
    noDataText: "डेटा अभी उपलब्ध नहीं है",
    farmerTodayTitle: "🌡️ आज की खेत स्थिति",
    farmerRainHumidityTitle: "🌧 बारिश और नमी सारांश",
    farmerCropAdviceTitle: "🌱 खेती सलाह",
    weatherLabel: "मौसम",
    riskLabel: "जोखिम",
    tempRangeLabel: "तापमान",
    adviceLabel: "सलाह",
    rainChanceHigh: "बारिश की संभावना: अधिक",
    rainChanceMedium: "बारिश की संभावना: मध्यम",
    rainChanceLow: "बारिश की संभावना: कम",
    humidityVeryMoist: "हवा बहुत नम है (फंगस जोखिम)",
    humidityMoist: "हवा नम है",
    humidityDry: "हवा सूखी है",
    adviceGoodMessage: "मौसम अच्छा है - खेत का काम कर सकते हैं।",
    adviceHighRainMessage: "बारिश का मौका ज्यादा है - खेत में सावधानी रखें।",
    adviceHeatMessage: "गर्मी ज्यादा है - सिंचाई जरूरी है।",
    adviceMedRainMessage: "बारिश का मौका मध्यम है - तैयारी रखें।",
    adviceHighHumidityMessage: "नमी ज्यादा है - फंगस का जोखिम बढ़ सकता है।",
    adviceWarmMessage: "हल्की गर्मी है - पानी पर ध्यान रखें।",
    actionRiskLine: "आज जोखिम हो सकता है, सावधानी से काम करें।",
    actionGoodLine: "खेती के नियमित काम के लिए अच्छा दिन है।",
    metricTempRisk: "🔴 गर्मी ज्यादा है - सिंचाई जरूरी है",
    metricTempModerateHot: "🟡 गर्म मौसम - दोपहर में सावधानी रखें",
    metricTempModerateCold: "🟡 ठंड है - सुबह के काम की योजना बनाएं",
    metricTempGood: "🟢 खेत के काम के लिए मौसम अच्छा है",
    metricTempNoData: "🌡 डेटा अभी उपलब्ध नहीं है",
    metricSoilRisk: "🔴 मिट्टी सूखी है - सिंचाई करें",
    metricSoilModerate: "🟡 मिट्टी का पानी मध्यम है",
    metricSoilGood: "🟢 मिट्टी का पानी सही है",
    metricSoilNoData: "💧 डेटा अभी उपलब्ध नहीं है",
    metricNdviRisk: "🔴 फसल स्वास्थ्य कमजोर दिख रहा है",
    metricNdviModerate: "🟡 फसल स्वास्थ्य मध्यम है",
    metricNdviGood: "🟢 फसल स्वास्थ्य अच्छा है",
    metricNdviNoData: "🌱 डेटा अभी उपलब्ध नहीं है",
    metricWindRisk: "🔴 हवा तेज है - स्प्रे से बचें",
    metricWindModerate: "🟡 हवा मध्यम है - सावधानी रखें",
    metricWindGood: "🟢 हवा सामान्य है",
    metricWindNoData: "🌬 डेटा अभी उपलब्ध नहीं है",
    useBtn: "उपयोग करें",
    deleteBtn: "हटाएं",
    mobileNavHome: "🏠 होम",
    mobileNavFarms: "🚜 खेत",
    mobileNavMap: "🗺 मैप",
    mobileNavWeather: "🌦 मौसम",
    assistantTitle: "AgroCast सहायक",
    assistantSubtitle: "आवाज में पूछें और खेती के छोटे जवाब टेक्स्ट व ऑडियो में पाएं।",
    assistantListening: "सुन रहा है...",
    assistantThinking: "सोच रहा है...",
    assistantMicDenied: "माइक्रोफोन अनुमति नहीं मिली। अनुमति दें या टेक्स्ट में पूछें।",
    assistantMicUnsupported: "इस ब्राउज़र में वॉइस रिकॉर्डिंग समर्थित नहीं है। टेक्स्ट से पूछें।",
    assistantEmpty: "कृपया पहले सवाल लिखें या बोलें।",
    assistantError: "अनुरोध पूरा नहीं हो सका। फिर से कोशिश करें।",
  },
};

let tempChart;
let humidityChart;
let hyperLocalChart;
let forecastQuickChart;
let historyChart;
let comparisonChart;
let farmMap;
let farmMarker;
let ndviRing;
let farmLayerGroup;
let plotLayerGroup;
let gpsMarker;

const authView = document.getElementById("authView");
const appView = document.getElementById("appView");
const authForm = document.getElementById("authForm");
const authMsg = document.getElementById("authMsg");
const nameGroup = document.getElementById("nameGroup");
const authSubmitBtn = document.getElementById("authSubmitBtn");
const loginModeBtn = document.getElementById("loginModeBtn");
const signupModeBtn = document.getElementById("signupModeBtn");
const profileCard = document.getElementById("profileCard");
const profileMenu = document.getElementById("profileMenu");
const profileMenuToggleBtn = document.getElementById("profileMenuToggle");
const profileDropdown = document.getElementById("profileDropdown");
const adminTabBtn = document.getElementById("adminTabBtn");

const latInput = document.getElementById("latInput");
const lonInput = document.getElementById("lonInput");
const locationSearchInput = document.getElementById("locationSearchInput");
const locationResults = document.getElementById("locationResults");
const statePresetSelect = document.getElementById("statePresetSelect");
const districtPresetSelect = document.getElementById("districtPresetSelect");
const farmsList = document.getElementById("farmsList");
const farmSelectDropdown = document.getElementById("farmSelectDropdown");
const farmCreateModal = document.getElementById("farmCreateModal");
const farmCreateForm = document.getElementById("farmCreateForm");
const farmModalLocationText = document.getElementById("farmModalLocationText");
const farmModalNameInput = document.getElementById("farmModalNameInput");
const farmModalCropInput = document.getElementById("farmModalCropInput");
const farmModalSizeInput = document.getElementById("farmModalSizeInput");
const farmModalError = document.getElementById("farmModalError");
const farmModalCancelBtn = document.getElementById("farmModalCancelBtn");
const settingsMsg = document.getElementById("settingsMsg");
const gpsStatus = document.getElementById("gpsStatus");
const actionStatus = document.getElementById("actionStatus");
const farmSidebar = document.getElementById("farmSidebar");
const farmSidebarToggleBtn = document.getElementById("farmSidebarToggle");

let refreshTimer = null;
let actionStatusTimer = null;

const assistantChatState = {
  initialized: false,
  messages: [],
  mediaRecorder: null,
  mediaStream: null,
  audioChunks: [],
  isRecording: false,
};

function assistantElements() {
  return {
    messagesEl: document.getElementById("chat-messages"),
    micBtn: document.getElementById("mic-btn-chat"),
    micStatus: document.getElementById("mic-status-chat"),
    textForm: document.getElementById("chat-text-form"),
    inputEl: document.getElementById("chat-input"),
  };
}

function setAssistantStatus(message, visible = true) {
  const { micStatus } = assistantElements();
  if (!micStatus) return;
  micStatus.textContent = message;
  micStatus.hidden = !visible;
}

function assistantPushMessage(role, text) {
  const content = String(text || "").trim();
  if (!content) return;
  assistantChatState.messages.push({ role, text: content });
  renderAssistantMessages();
}

function renderAssistantMessages() {
  const { messagesEl } = assistantElements();
  if (!messagesEl) return;

  messagesEl.innerHTML = "";
  for (const msg of assistantChatState.messages) {
    const bubble = document.createElement("div");
    bubble.className = `chat-message ${msg.role === "user" ? "chat-message-user" : "chat-message-assistant"}`;
    bubble.textContent = msg.text;
    messagesEl.appendChild(bubble);
  }
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function decodeBase64AudioToUrl(base64String, mime = "audio/mpeg") {
  const clean = String(base64String || "").trim();
  if (!clean) return null;

  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mime });
  return URL.createObjectURL(blob);
}

function playAssistantAudio(base64Audio, mime) {
  const audioUrl = decodeBase64AudioToUrl(base64Audio, mime || "audio/mpeg");
  if (!audioUrl) return;

  const audio = new Audio(audioUrl);
  audio.addEventListener("ended", () => {
    URL.revokeObjectURL(audioUrl);
  });
  audio.play().catch(() => {
    URL.revokeObjectURL(audioUrl);
  });
}

async function sendAssistantTextQuery(message) {
  const forecast = state.forecastBundle;
  let context = null;

  if (forecast && typeof forecast === "object") {
    const summary = forecast.summary || {};
    const satellite = forecast.satellite || {};
    const alerts = Array.isArray(forecast.alerts) ? forecast.alerts : [];

    const summaryPayload = {
      max_pred_temp: Number.isFinite(summary.max_pred_temp) ? summary.max_pred_temp : null,
      avg_humidity: Number.isFinite(summary.avg_humidity) ? summary.avg_humidity : null,
      max_precip: Number.isFinite(summary.max_precip) ? summary.max_precip : null,
    };

    const satellitePayload = {
      NDVI: Number.isFinite(satellite.NDVI) ? satellite.NDVI : null,
      Soil_Moisture: Number.isFinite(satellite.Soil_Moisture) ? satellite.Soil_Moisture : null,
      Surface_Temp: Number.isFinite(satellite.Surface_Temp) ? satellite.Surface_Temp : null,
    };

    const alertsPayload = alerts.slice(0, 5).map((alertItem) => ({
      title: alertItem && alertItem.title ? String(alertItem.title) : null,
      risk: alertItem && alertItem.risk ? String(alertItem.risk) : null,
      level: alertItem && alertItem.level ? String(alertItem.level) : null,
    }));

    const adviceText = typeof forecast.advice === "string" ? forecast.advice : null;

    const hasSummary =
      summaryPayload.max_pred_temp !== null
      || summaryPayload.avg_humidity !== null
      || summaryPayload.max_precip !== null;
    const hasSatellite =
      satellitePayload.NDVI !== null
      || satellitePayload.Soil_Moisture !== null
      || satellitePayload.Surface_Temp !== null;
    const hasAlerts = alertsPayload.length > 0;
    const hasAdvice = Boolean(adviceText);

    if (hasSummary || hasSatellite || hasAlerts || hasAdvice) {
      context = {
        summary: summaryPayload,
        satellite: satellitePayload,
        alerts: alertsPayload,
        advice: adviceText,
      };
    }
  }

  const response = await apiRequest("/api/chatbot-text", {
    method: "POST",
    body: JSON.stringify({ message, lang: state.lang || "en", context }),
  });

  if (!response.ok) {
    let detail = t("assistantError");
    try {
      const errorData = await response.json();
      detail = errorData.detail || detail;
    } catch (_err) {
      // Keep default text when backend did not return JSON.
    }
    throw new Error(detail);
  }

  return response.json();
}

async function submitAssistantText() {
  const { inputEl } = assistantElements();
  if (!inputEl) return;
  const userMessage = String(inputEl.value || "").trim();
  if (!userMessage) {
    setAssistantStatus(t("assistantEmpty"), true);
    return;
  }

  assistantPushMessage("user", userMessage);
  setAssistantStatus(t("assistantThinking"), true);

  try {
    const data = await sendAssistantTextQuery(userMessage);
    assistantPushMessage("assistant", data.text || t("assistantError"));
    playAssistantAudio(data.audio_base64, data.audio_mime);
    if (data.warning) setAssistantStatus(data.warning, true);
    else setAssistantStatus("", false);
    inputEl.value = "";
  } catch (err) {
    assistantPushMessage("assistant", err.message || t("assistantError"));
    setAssistantStatus(err.message || t("assistantError"), true);
  }
}

async function submitAssistantVoice(audioBlob) {
  const formData = new FormData();
  formData.append("audio", audioBlob, "chat-question.webm");
  formData.append("lang", state.lang);

  const headers = {};
  if (state.accessToken) headers.Authorization = `Bearer ${state.accessToken}`;

  const response = await fetch("/api/chatbot-voice", {
    method: "POST",
    headers,
    body: formData,
  });

  if (!response.ok) {
    let detail = t("assistantError");
    try {
      const errorData = await response.json();
      detail = errorData.detail || detail;
    } catch (_err) {
      // Keep default text when backend did not return JSON.
    }
    throw new Error(detail);
  }

  return response.json();
}

function bindAssistantMicEvents(recognition) {
  const { micBtn } = assistantElements();
  if (!micBtn) return;

  const startRecording = () => {
    try {
      // Set language based on app language
      recognition.lang = state.lang === "hi" ? "hi-IN" : "en-US";
      recognition.start();
      setAssistantStatus(t("assistantListening"), true);
      micBtn.classList.add("recording");
    } catch (e) {
      // Ignore if already started
    }
  };

  const stopRecording = () => {
    recognition.stop();
    micBtn.classList.remove("recording");
  };

  // Desktop mouse interactions: hold-to-talk
  micBtn.addEventListener("mousedown", startRecording);
  micBtn.addEventListener("mouseup", stopRecording);
  micBtn.addEventListener("mouseleave", stopRecording);

  // Mobile touch support
  micBtn.addEventListener(
    "touchstart",
    (event) => {
      event.preventDefault();
      startRecording();
    },
    { passive: false }
  );
  micBtn.addEventListener(
    "touchend",
    (event) => {
      event.preventDefault();
      stopRecording();
    },
    { passive: false }
  );
}

async function initAssistantChat() {
  if (assistantChatState.initialized) return;
  if (currentRoutePage() !== "assistant") return;

  const { messagesEl, textForm, inputEl, micBtn } = assistantElements();
  if (!messagesEl) return;

  assistantChatState.initialized = true;
  assistantChatState.messages = [];

  // Handle text submission (unchanged)
  if (textForm) {
    textForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      await submitAssistantText();
    });
  }

  // NEW: native browser speech recognition
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    setAssistantStatus(t("assistantMicUnsupported"), true);
    if (micBtn) micBtn.disabled = true;
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = async (event) => {
    const transcript = event.results[0][0].transcript || "";

    if (inputEl) {
      inputEl.value = transcript;
    }

    if (!transcript.trim()) {
      setAssistantStatus(t("assistantEmpty"), true);
      return;
    }

    setAssistantStatus(t("assistantThinking"), true);
    await submitAssistantText();
  };

  recognition.onerror = (event) => {
    console.error("Speech Recognition Error:", event.error);
    if (event.error !== "no-speech") {
      setAssistantStatus("Mic error: " + event.error, true);
    } else {
      setAssistantStatus("", false);
    }
  };

  recognition.onend = () => {
    if (micBtn) micBtn.classList.remove("recording");
  };

  bindAssistantMicEvents(recognition);
}

function setLoading(isLoading) {
  if (!appView) return;
  appView.classList.toggle("loading", Boolean(isLoading));
}

function updateLastUpdated(date = new Date()) {
  const lastUpdatedText = document.getElementById("lastUpdatedText");
  if (!lastUpdatedText) return;
  const when = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(when.getTime())) {
    lastUpdatedText.textContent = "Last updated: --";
    return;
  }
  lastUpdatedText.textContent = `Last updated: ${when.toLocaleString()}`;
}

function t(key) {
  return i18n[state.lang][key] || i18n.en[key] || key;
}

function applyTranslations() {
  const ids = [
    "farmSidebarToggle",
    "brandTagline", "tabDashboard", "tabForecast", "tabMap", "tabAlerts", "tabAssistant", "tabInsights", "farmsTitle",
    "heroTitle", "heroSubtitle", "metricTempTitle", "metricSoilTitle", "metricNdviTitle", "metricWindTitle",
    "mapTitle", "ndviLegendText", "forecastHeaderTime", "forecastHeaderTemp", "forecastHeaderHumidity",
    "forecastHeaderRain", "alertsTitle", "alertsHint", "adviceTitle", "adviceHint", "adviceStepsTitle", "historyChartTitle", "comparisonChartTitle", "insightsSimpleTitle", "insightsSimpleHint", "settingsTitle", "settingsHelpText", "settingsAutoHint",
    "farmSelectionLabel", "farmModalTitle", "farmModalNameLabel", "farmModalCropLabel", "farmModalSizeLabel",
    "farmModalSaveBtn", "farmModalCancelBtn", "farmsHint", "gpsHint", "mapGuideBubble", "howToUseTitle", "guideStep1",
    "guideStep2", "guideStep3", "guideStep4", "hearInstructionsHint", "tempOutlookTitle", "humidityRainTitle",
    "hyperlocalTitle", "statusTitle", "forecastSimpleHeading", "forecastCardsHint", "forecastChartTitle", "forecastTimelineTitle", "forecastTableTitle",
    "assistantTitle", "assistantSubtitle",
  ];

  for (const id of ids) {
    const el = document.getElementById(id);
    if (el) el.textContent = t(id);
  }

  const locationSearchBtn = document.getElementById("locationSearchBtn");
  const applyPresetBtn = document.getElementById("applyPresetBtn");
  const farmModalSaveBtn = document.getElementById("farmModalSaveBtn");
  const saveSettingsBtn = document.getElementById("saveSettingsBtn");
  const quickSetupAlertsBtn = document.getElementById("quickSetupAlertsBtn");
  const sendTestAlertBtn = document.getElementById("sendTestAlertBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const profileMenuToggle = document.getElementById("profileMenuToggle");
  const gpsBtn = document.getElementById("gpsBtn");
  const checkWeatherBtn = document.getElementById("checkWeatherBtn");
  const mapLocateBtn = document.getElementById("mapLocateBtn");
  const hearInstructionsBtn = document.getElementById("hearInstructionsBtn");
  const mobileNavHome = document.getElementById("mobileNavHome");
  const mobileNavFarms = document.getElementById("mobileNavFarms");
  const mobileNavMap = document.getElementById("mobileNavMap");
  const mobileNavWeather = document.getElementById("mobileNavWeather");

  if (locationSearchBtn) locationSearchBtn.textContent = t("find");
  if (applyPresetBtn) applyPresetBtn.textContent = t("apply");
  if (farmModalSaveBtn) farmModalSaveBtn.textContent = t("farmModalSaveBtn");
  if (quickSetupAlertsBtn) quickSetupAlertsBtn.textContent = t("quickSetupAlerts");
  if (sendTestAlertBtn) sendTestAlertBtn.textContent = t("sendTestAlert");
  if (saveSettingsBtn) saveSettingsBtn.textContent = t("saveSettings");
  if (logoutBtn) logoutBtn.textContent = t("logout");
  if (profileMenuToggle) {
    profileMenuToggle.setAttribute("aria-label", t("profileMenuLabel"));
    profileMenuToggle.title = t("profileMenuLabel");
  }
  if (gpsBtn) gpsBtn.textContent = t("useMyLocation");
  if (checkWeatherBtn) checkWeatherBtn.textContent = t("checkWeather");
  if (mapLocateBtn) mapLocateBtn.textContent = t("useMyLocation");
  if (hearInstructionsBtn) hearInstructionsBtn.textContent = t("hearInstructionsBtn");
  if (mobileNavHome) mobileNavHome.textContent = t("mobileNavHome");
  if (mobileNavFarms) mobileNavFarms.textContent = t("mobileNavFarms");
  if (mobileNavMap) mobileNavMap.textContent = t("mobileNavMap");
  if (mobileNavWeather) mobileNavWeather.textContent = t("mobileNavWeather");
  if (loginModeBtn) loginModeBtn.textContent = t("login");
  if (signupModeBtn) signupModeBtn.textContent = t("signup");

  if (farmModalLocationText && state.pendingFarmModal?.lat != null && state.pendingFarmModal?.lon != null) {
    farmModalLocationText.textContent = `${t("farmModalLocationPrefix")}: ${Number(state.pendingFarmModal.lat).toFixed(5)}, ${Number(state.pendingFarmModal.lon).toFixed(5)}`;
  }

  setMode(state.mode);
  renderFarms();
  if (state.forecastBundle) {
    renderMetrics(state.forecastBundle);
    renderFarmerSummaryCards(state.forecastBundle.predictions || [], state.forecastBundle.hyperlocal_forecast || []);
    renderForecastCards(state.forecastBundle.predictions || []);
    renderAlerts(state.forecastBundle);
  }
  renderInsightsAlternatives(state.historyRows, state.comparisonSeries);
  setActiveMobileNav(currentRoutePage());
}

function roleLabel(role) {
  return String(role || "").toLowerCase() === "admin" ? t("profileRoleAdmin") : t("profileRoleFarmer");
}

function renderProfileCard() {
  if (!profileCard) return;

  const isLoggedIn = Boolean(state.accessToken && state.username);
  if (!isLoggedIn) {
    profileCard.innerHTML = `<p class='muted'>${t("loggedOut")}</p>`;
    return;
  }

  const safeName = String(state.username || "Farmer");
  profileCard.innerHTML = `<strong>${safeName}</strong><p class='muted'>${roleLabel(state.role)}</p>`;
}

function toggleProfileMenu(forceOpen = null) {
  if (!profileMenuToggleBtn || !profileDropdown) return;
  const nextOpen = forceOpen == null ? profileDropdown.hidden : Boolean(forceOpen);
  profileDropdown.hidden = !nextOpen;
  profileMenuToggleBtn.setAttribute("aria-expanded", String(nextOpen));
}

function closeProfileMenu() {
  toggleProfileMenu(false);
}

function setActiveMobileNav(page) {
  const isFarmsAnchor = String(window.location.hash || "") === "#farmsTitle" || Boolean(farmSidebar?.classList.contains("open"));
  const map = {
    dashboard: isFarmsAnchor ? "farms" : "dashboard",
    insights: "dashboard",
    alerts: "dashboard",
    assistant: "dashboard",
    forecast: "forecast",
    map: "map",
  };
  const activeTarget = map[page] || "dashboard";

  for (const btn of document.querySelectorAll(".mobile-nav-btn")) {
    const btnTarget = btn.getAttribute("data-mobile-nav") || "";
    const isActive = btnTarget === activeTarget;
    btn.classList.toggle("active", isActive);
  }
}

function isNarrowViewport() {
  return window.matchMedia("(max-width: 800px)").matches;
}

function toggleFarmSidebar(forceOpen = null) {
  if (!farmSidebar || !farmSidebarToggleBtn) return;
  if (!isNarrowViewport()) {
    farmSidebar.classList.remove("open");
    farmSidebarToggleBtn.setAttribute("aria-expanded", "false");
    return;
  }

  const nextOpen = forceOpen == null ? !farmSidebar.classList.contains("open") : Boolean(forceOpen);
  farmSidebar.classList.toggle("open", nextOpen);
  farmSidebarToggleBtn.setAttribute("aria-expanded", String(nextOpen));
}

function setLanguage(lang) {
  state.lang = lang === "hi" ? "hi" : "en";
  localStorage.setItem("lang", state.lang);
  const langEnButton = document.getElementById("langEnBtn");
  const langHiButton = document.getElementById("langHiBtn");
  if (langEnButton) langEnButton.classList.toggle("active", state.lang === "en");
  if (langHiButton) langHiButton.classList.toggle("active", state.lang === "hi");
  applyTranslations();
}

function fmt(value, digits = 1, suffix = "") {
  const num = Number(value);
  if (!Number.isFinite(num)) return "--";
  return `${num.toFixed(digits)}${suffix}`;
}

function setLocationMode(mode) {
  const normalized = ["farm", "manual", "current"].includes(String(mode)) ? String(mode) : "farm";
  state.locationMode = normalized;
  localStorage.setItem("locationMode", normalized);
}

function setGpsStatus(message) {
  if (gpsStatus) gpsStatus.textContent = message || "";
}

function showActionStatus(message, tone = "good") {
  if (!actionStatus) return;
  actionStatus.textContent = message || "";
  actionStatus.classList.remove("good", "moderate", "risk");
  actionStatus.classList.add(tone);
  if (actionStatusTimer) clearTimeout(actionStatusTimer);
  actionStatusTimer = setTimeout(() => {
    actionStatus.textContent = "";
    actionStatus.classList.remove("good", "moderate", "risk");
  }, 3500);
}

function closeFarmCreateModal() {
  if (!farmCreateModal) return;
  farmCreateModal.hidden = true;
  if (farmModalError) {
    farmModalError.hidden = true;
    farmModalError.textContent = "";
  }
}

function openFarmCreateModal(lat, lon, defaults = {}) {
  if (!farmCreateModal) return Promise.resolve(null);

  const defaultName = String(defaults.name || "My Farm").trim() || "My Farm";
  const defaultCrop = String(defaults.crop_type || "Mixed").trim() || "Mixed";
  const defaultSize = Number(defaults.farm_size_acres || 1);

  if (farmModalLocationText) {
    farmModalLocationText.textContent = `${t("farmModalLocationPrefix")}: ${Number(lat).toFixed(5)}, ${Number(lon).toFixed(5)}`;
  }
  if (farmModalNameInput) farmModalNameInput.value = defaultName;
  if (farmModalCropInput) farmModalCropInput.value = defaultCrop;
  if (farmModalSizeInput) farmModalSizeInput.value = String(Number.isFinite(defaultSize) ? Math.max(defaultSize, 0.1) : 1);
  if (farmModalError) {
    farmModalError.hidden = true;
    farmModalError.textContent = "";
  }

  farmCreateModal.hidden = false;
  if (farmModalNameInput) farmModalNameInput.focus();

  return new Promise((resolve) => {
    state.pendingFarmModal = { resolve, lat: Number(lat), lon: Number(lon) };
  });
}

function resolveFarmCreateModal(result) {
  if (!state.pendingFarmModal) return;
  const resolver = state.pendingFarmModal.resolve;
  state.pendingFarmModal = null;
  closeFarmCreateModal();
  resolver(result);
}

function findFarmByCoordinates(lat, lon, tolerance = 0.0008) {
  const targetLat = Number(lat);
  const targetLon = Number(lon);
  if (!Number.isFinite(targetLat) || !Number.isFinite(targetLon)) return null;

  return state.farms.find((farm) => {
    const farmLat = Number(farm.lat);
    const farmLon = Number(farm.lon);
    return Math.abs(farmLat - targetLat) <= tolerance && Math.abs(farmLon - targetLon) <= tolerance;
  }) || null;
}

async function createFarmAtLocation(lat, lon, defaults = {}) {
  const modalResult = await openFarmCreateModal(lat, lon, defaults);
  if (!modalResult || !modalResult.save) return null;

  const response = await apiRequest("/farms", {
    method: "POST",
    body: JSON.stringify({
      name: modalResult.name,
      crop_type: modalResult.crop_type,
      farm_size_acres: modalResult.farm_size_acres,
      lat: Number(lat),
      lon: Number(lon),
    }),
  });

  if (!response.ok) {
    showActionStatus(t("farmCreateFailed"), "risk");
    return null;
  }

  const data = await response.json();
  return data?.farm || null;
}

async function ensureFarmForLocation(lat, lon, defaults = {}) {
  const prevState = {
    lat: state.lat,
    lon: state.lon,
    selectedFarmId: state.selectedFarmId,
    locationMode: state.locationMode,
  };

  const existing = findFarmByCoordinates(lat, lon);
  if (existing) {
    setLocationMode("farm");
    await selectFarmById(Number(existing.id));
    await refreshFarmDropdown(Number(existing.id));
    return true;
  }

  const createdFarm = await createFarmAtLocation(lat, lon, defaults);
  if (!createdFarm?.id) {
    state.lat = prevState.lat;
    state.lon = prevState.lon;
    state.selectedFarmId = prevState.selectedFarmId;
    setLocationMode(prevState.locationMode);
    if (latInput) latInput.value = state.lat;
    if (lonInput) lonInput.value = state.lon;
    return false;
  }

  const farmId = Number(createdFarm.id);
  setLocationMode("farm");
  state.selectedFarmId = farmId;
  localStorage.setItem("selectedFarmId", String(farmId));
  await refreshFarmDropdown(farmId);
  await selectFarmById(farmId);
  showActionStatus(t("farmSaved"), "good");
  return true;
}

function getCropHealthInfo(bundle) {
  const ndvi = Number(bundle?.satellite?.NDVI ?? 0);
  if (ndvi >= 0.55) return { cls: "good", text: t("cropHealthHealthy") };
  if (ndvi >= 0.35) return { cls: "moderate", text: t("cropHealthModerate") };
  return { cls: "risk", text: t("cropHealthRisk") };
}

function getWeatherRiskInfo(bundle) {
  const alerts = Array.isArray(bundle?.alerts) ? bundle.alerts : [];
  const highRisk = alerts.some((a) => String(a.level || "").toLowerCase().includes("critical"));
  if (highRisk) return { cls: "risk", text: t("weatherRiskHigh") };

  const maxPrecip = Number(bundle?.summary?.max_precip ?? 0);
  if (maxPrecip >= 60) return { cls: "moderate", text: t("weatherRiskModerate") };
  return { cls: "good", text: t("weatherRiskGood") };
}

function renderStatusIndicators(bundle) {
  const cropBadge = document.getElementById("cropHealthBadge");
  const weatherBadge = document.getElementById("weatherRiskBadge");
  if (!cropBadge || !weatherBadge) return;

  const crop = getCropHealthInfo(bundle);
  const weather = getWeatherRiskInfo(bundle);

  cropBadge.className = `status-badge ${crop.cls}`;
  cropBadge.textContent = crop.text;

  weatherBadge.className = `status-badge ${weather.cls}`;
  weatherBadge.textContent = weather.text;
}

function updateFarmCardStatusBadges() {
  const crop = getCropHealthInfo(state.forecastBundle || {});
  const weather = getWeatherRiskInfo(state.forecastBundle || {});

  for (const badge of document.querySelectorAll(".farm-card-crop-status")) {
    badge.className = `status-badge ${crop.cls} farm-card-crop-status`;
    badge.textContent = crop.text;
  }

  for (const badge of document.querySelectorAll(".farm-card-weather-status")) {
    badge.className = `status-badge ${weather.cls} farm-card-weather-status`;
    badge.textContent = weather.text;
  }
}

function hearInstructions() {
  if (typeof speechSynthesis === "undefined") {
    showActionStatus("Voice guide is not supported on this browser.", "moderate");
    return;
  }

  const text = t("hearInstructionsText");
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.92;
  utterance.pitch = 1;
  if (state.lang === "hi") utterance.lang = "hi-IN";
  speechSynthesis.speak(utterance);
}

async function selectFarmById(farmId) {
  const farm = state.farms.find((f) => Number(f.id) === Number(farmId));
  if (!farm) return;

  setLocationMode("farm");
  state.selectedFarmId = Number(farm.id);
  localStorage.setItem("selectedFarmId", String(state.selectedFarmId));
  state.lat = Number(farm.lat);
  state.lon = Number(farm.lon);
  localStorage.setItem("lat", String(state.lat));
  localStorage.setItem("lon", String(state.lon));
  if (latInput) latInput.value = state.lat;
  if (lonInput) lonInput.value = state.lon;

  if (farmSelectDropdown) {
    farmSelectDropdown.value = String(state.selectedFarmId);
  }

  await loadForecast();
  await loadHistoryAndComparison();
  await loadFarmSettings();
  await loadDeliveryLogs();
  await loadPlotsForSelectedFarm();
  showActionStatus(t("weatherUpdated"), "good");
}

function rebuildFarmDropdown(preferredFarmId = null) {
  if (!farmSelectDropdown) return;

  farmSelectDropdown.innerHTML = "";
  if (!state.farms.length) {
    const empty = document.createElement("option");
    empty.value = "";
    empty.textContent = "No farms available";
    farmSelectDropdown.appendChild(empty);
    farmSelectDropdown.disabled = true;
    return;
  }

  farmSelectDropdown.disabled = false;
  if (state.locationMode !== "farm") {
    const custom = document.createElement("option");
    custom.value = "";
    custom.textContent = state.locationMode === "current" ? "Using current location" : "Using manual location";
    farmSelectDropdown.appendChild(custom);
  }

  for (const farm of state.farms) {
    const opt = document.createElement("option");
    opt.value = String(farm.id);
    opt.textContent = `${farm.name} (${Number(farm.lat).toFixed(3)}, ${Number(farm.lon).toFixed(3)})`;
    farmSelectDropdown.appendChild(opt);
  }

  if (state.locationMode === "farm") {
    const selectedId = Number(preferredFarmId || state.selectedFarmId || state.farms[0].id);
    farmSelectDropdown.value = String(selectedId);
  } else {
    farmSelectDropdown.value = "";
  }
}

function compactDateTimeLabel(rawValue) {
  const dt = new Date(rawValue);
  if (Number.isNaN(dt.getTime())) return "--";
  return dt.toLocaleString([], {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function ndviColor(ndviValue) {
  const ndvi = Number(ndviValue);
  if (!Number.isFinite(ndvi)) return "#8a8a8a";
  if (ndvi < 0.35) return "#c74431";
  if (ndvi < 0.55) return "#e07a2d";
  return "#2f6f47";
}

function setMode(mode) {
  state.mode = mode;
  const signup = mode === "signup";
  if (nameGroup) nameGroup.hidden = !signup;
  if (authSubmitBtn) authSubmitBtn.textContent = signup ? t("createAccount") : t("login");
  if (loginModeBtn) loginModeBtn.classList.toggle("active", !signup);
  if (signupModeBtn) signupModeBtn.classList.toggle("active", signup);
  if (authMsg) authMsg.textContent = "";
}

async function apiRequest(path, options = {}, retry = true) {
  const headers = options.headers || {};
  if (state.accessToken) headers.Authorization = `Bearer ${state.accessToken}`;

  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });

  if ((response.status === 401 || response.status === 403) && retry && state.refreshToken) {
    const ok = await refreshAccessToken();
    if (ok) return apiRequest(path, options, false);
  }

  return response;
}

async function refreshAccessToken() {
  try {
    const response = await fetch("/auth/refresh", {
      method: "POST",
      headers: { Authorization: `Bearer ${state.refreshToken}` },
    });

    if (!response.ok) {
      return false;
    }

    const data = await response.json();
    state.accessToken = data.access_token;
    localStorage.setItem("accessToken", state.accessToken);
    return true;
  } catch (_err) {
    return false;
  }
}

function setAuthSession(data) {
  state.accessToken = data.access_token;
  state.refreshToken = data.refresh_token;
  state.username = data.username;
  state.role = data.role || "farmer";

  localStorage.setItem("accessToken", state.accessToken);
  localStorage.setItem("refreshToken", state.refreshToken);
  localStorage.setItem("username", state.username);
  localStorage.setItem("role", state.role);
}

function doLogout() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("username");
  localStorage.removeItem("role");
  localStorage.removeItem("selectedFarmId");
  state.accessToken = "";
  state.refreshToken = "";
  state.username = "";
  state.role = "farmer";
  state.selectedFarmId = null;
  window.location.href = "/login";
}

function showAuth() {
  const isAppRoute = String(window.location.pathname || "").startsWith("/app/");
  if (isAppRoute) {
    if (authView) authView.hidden = true;
    if (appView) appView.hidden = false;
    return;
  }
  if (authView) authView.hidden = false;
  if (appView) appView.hidden = true;
  renderProfileCard();
  closeProfileMenu();
}

function showApp() {
  if (authView) authView.hidden = true;
  if (appView) appView.hidden = false;
  renderProfileCard();

  if (adminTabBtn) adminTabBtn.hidden = state.role !== "admin";
  if (latInput) latInput.value = state.lat;
  if (lonInput) lonInput.value = state.lon;
}

function switchTab(tabId) {
  const tabs = Array.from(document.querySelectorAll(".tab"));
  if (!tabs.length) return;

  const hasTarget = tabs.some((tab) => tab.id === tabId);
  const safeTabId = hasTarget ? tabId : (tabs[0]?.id || tabId);

  for (const tab of tabs) tab.classList.toggle("active", tab.id === safeTabId);
  for (const btn of document.querySelectorAll(".nav-btn")) btn.classList.toggle("active", btn.dataset.tab === safeTabId);

  if (safeTabId === "dashboard") {
    if (tempChart) tempChart.resize();
    if (humidityChart) humidityChart.resize();
    if (hyperLocalChart) hyperLocalChart.resize();
  }

  if (safeTabId === "forecast") {
    if (forecastQuickChart) forecastQuickChart.resize();
  }

  if (safeTabId === "insights") {
    if (historyChart) historyChart.resize();
    if (comparisonChart) comparisonChart.resize();
  }

  if (safeTabId === "map") {
    setTimeout(() => {
      if (farmMap) farmMap.invalidateSize();
    }, 150);
  }
}

function syncRouteVisibility() {
  const page = currentRoutePage();
  const tabs = Array.from(document.querySelectorAll(".tab"));
  if (!tabs.length) return;

  const target = tabs.find((tab) => tab.id === page) || tabs[0];
  for (const tab of tabs) tab.classList.toggle("active", tab === target);

  // Defensive display guard in case any stale CSS/JS state previously hid tab content.
  target.style.display = "block";
}

function renderMetrics(bundle) {
  const sat = bundle.satellite || {};
  const weather = bundle.weather || [];
  const predictions = bundle.predictions || [];
  const wind = weather.length ? weather.reduce((a, r) => a + (Number(r.wind_speed) || 0), 0) / weather.length : null;
  const liveTemp = weather.length ? Number(weather[0]?.temp) : Number.NaN;
  const predictedTemp = predictions.length ? Number(predictions[0]?.predicted_temp) : Number.NaN;
  const fallbackTemp = Number(sat.Surface_Temp);
  const shownTemp = Number.isFinite(liveTemp)
    ? liveTemp
    : (Number.isFinite(predictedTemp) ? predictedTemp : fallbackTemp);

  const metricTemp = document.getElementById("metricTemp");
  const metricSoil = document.getElementById("metricSoil");
  const metricNdvi = document.getElementById("metricNdvi");
  const metricWind = document.getElementById("metricWind");
  const soilPercent = Number(sat.Soil_Moisture) * 100;

  if (metricTemp) metricTemp.textContent = fmt(shownTemp, 1, " C");
  if (metricSoil) metricSoil.textContent = fmt(soilPercent, 0, "%");
  if (metricNdvi) metricNdvi.textContent = fmt(sat.NDVI, 2, "");
  if (metricWind) metricWind.textContent = fmt(wind, 1, " km/h");

  renderMetricAlternatives({ shownTemp, soilPercent, ndvi: Number(sat.NDVI), wind });
}

function setMetricHint(id, text, tone) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.classList.remove("good", "moderate", "risk");
  if (tone) el.classList.add(tone);
}

function renderMetricAlternatives(values) {
  const temp = Number(values.shownTemp);
  const soil = Number(values.soilPercent);
  const ndvi = Number(values.ndvi);
  const wind = Number(values.wind);

  if (Number.isFinite(temp)) {
    if (temp > 35) setMetricHint("metricTempHint", t("metricTempRisk"), "risk");
    else if (temp > 30) setMetricHint("metricTempHint", t("metricTempModerateHot"), "moderate");
    else if (temp < 12) setMetricHint("metricTempHint", t("metricTempModerateCold"), "moderate");
    else setMetricHint("metricTempHint", t("metricTempGood"), "good");
  } else {
    setMetricHint("metricTempHint", t("metricTempNoData"), "moderate");
  }

  if (Number.isFinite(soil)) {
    if (soil < 20) setMetricHint("metricSoilHint", t("metricSoilRisk"), "risk");
    else if (soil < 35) setMetricHint("metricSoilHint", t("metricSoilModerate"), "moderate");
    else setMetricHint("metricSoilHint", t("metricSoilGood"), "good");
  } else {
    setMetricHint("metricSoilHint", t("metricSoilNoData"), "moderate");
  }

  if (Number.isFinite(ndvi)) {
    if (ndvi < 0.35) setMetricHint("metricNdviHint", t("metricNdviRisk"), "risk");
    else if (ndvi < 0.55) setMetricHint("metricNdviHint", t("metricNdviModerate"), "moderate");
    else setMetricHint("metricNdviHint", t("metricNdviGood"), "good");
  } else {
    setMetricHint("metricNdviHint", t("metricNdviNoData"), "moderate");
  }

  if (Number.isFinite(wind)) {
    if (wind > 25) setMetricHint("metricWindHint", t("metricWindRisk"), "risk");
    else if (wind > 15) setMetricHint("metricWindHint", t("metricWindModerate"), "moderate");
    else setMetricHint("metricWindHint", t("metricWindGood"), "good");
  } else {
    setMetricHint("metricWindHint", t("metricWindNoData"), "moderate");
  }
}

function renderForecastTable(predictions) {
  const body = document.getElementById("forecastBody");
  if (!body) return;
  body.innerHTML = "";

  for (const row of predictions.slice(0, 168)) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${new Date(row.datetime).toLocaleString()}</td>
      <td>${fmt(row.predicted_temp, 1, " C")}</td>
      <td>${fmt(row.predicted_humidity, 1, "%")}</td>
      <td>${fmt(row.predicted_precip, 1, "%")}</td>
    `;
    body.appendChild(tr);
  }
}

function classifyForecastStatus(temp, rain, humidity) {
  if (temp > 35 || rain > 70) return { cls: "risk", text: t("forecastStatusRisk") };
  if (temp > 30 || rain > 40 || humidity > 80) return { cls: "moderate", text: t("forecastStatusModerate") };
  return { cls: "good", text: t("forecastStatusGood") };
}

function rainWord(rain) {
  if (rain > 70) return t("forecastCardRainHigh");
  if (rain > 40) return t("forecastCardRainMedium");
  return t("forecastCardRainLow");
}

function humidityWord(humidity) {
  if (humidity > 80) return t("forecastCardHumidityHigh");
  if (humidity > 60) return t("forecastCardHumidityMedium");
  return t("forecastCardHumidityLow");
}

function forecastAdvice(temp, rain, humidity) {
  if (temp > 35) return t("forecastAdviceHeat");
  if (rain <= 40) return t("forecastAdviceLowRain");
  if (humidity > 80) return t("forecastAdviceHumidity");
  if (temp > 30 || rain > 40) return t("forecastAdviceModerate");
  return t("forecastAdviceGood");
}

function renderForecastCards(predictions) {
  const container = document.getElementById("forecastCardContainer");
  if (!container) return;

  const rows = Array.isArray(predictions) ? predictions.slice(0, 12) : [];
  if (!rows.length) {
    container.innerHTML = `<article class="forecast-card forecast-card-moderate"><p>${t("forecastNoData")}</p></article>`;
    return;
  }

  const tableRows = rows.map((row, idx) => {
    const dt = new Date(row.datetime);
    const slot = Number.isNaN(dt.getTime()) ? "--" : compactDateTimeLabel(row.datetime);
    const temp = Number(row.predicted_temp) || 0;
    const rain = Number(row.predicted_precip) || 0;
    const humidity = Number(row.predicted_humidity) || 0;
    const status = classifyForecastStatus(temp, rain, humidity);
    const advice = forecastAdvice(temp, rain, humidity);
    const icon = status.cls === "good" ? "🟢" : status.cls === "moderate" ? "🟡" : "🔴";
    const shortStatus = status.cls === "good"
      ? t("forecastStatusGoodShort")
      : status.cls === "moderate"
        ? t("forecastStatusModerateShort")
        : t("forecastStatusRiskShort");

    return `
      <tr>
        <td><strong>${idx === 0 ? t("forecastNow") : slot}</strong></td>
        <td>${fmt(temp, 1, " C")}</td>
        <td>${fmt(humidity, 0, "%")}</td>
        <td>${fmt(rain, 0, "%")} (${rainWord(rain)})</td>
        <td><span class="forecast-chip forecast-chip-${status.cls}">${icon} ${shortStatus}</span></td>
        <td class="forecast-advice-cell">${advice}</td>
      </tr>
    `;
  }).join("");

  container.innerHTML = `
    <div class="forecast-structured-wrap">
      <table class="forecast-structured-table">
        <thead>
          <tr>
            <th>${t("forecastHeaderTime")}</th>
            <th>${t("forecastHeaderTemp")}</th>
            <th>${t("forecastHeaderHumidity")}</th>
            <th>${t("forecastHeaderRain")}</th>
            <th>${t("forecastHeaderStatus")}</th>
            <th>${t("forecastHeaderAdviceAction")}</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    </div>
  `;
}

function renderForecastQuickChart(predictions) {
  const canvas = document.getElementById("forecastQuickChart");
  if (!canvas || typeof Chart === "undefined") return;

  const rows = Array.isArray(predictions) ? predictions.slice(0, 12) : [];
  if (!rows.length) {
    if (forecastQuickChart) {
      forecastQuickChart.destroy();
      forecastQuickChart = null;
    }
    return;
  }

  const labels = rows.map((r) => compactDateTimeLabel(r.datetime));
  const temps = rows.map((r) => Number(r.predicted_temp) || 0);
  const rain = rows.map((r) => Number(r.predicted_precip) || 0);

  if (forecastQuickChart) forecastQuickChart.destroy();

  forecastQuickChart = new Chart(canvas, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Temp (C)",
          data: temps,
          borderColor: "#d46f1d",
          backgroundColor: "rgba(212, 111, 29, 0.16)",
          fill: true,
          tension: 0.25,
        },
        {
          label: "Rain (%)",
          data: rain,
          borderColor: "#2f6f93",
          backgroundColor: "rgba(47, 111, 147, 0.16)",
          fill: false,
          tension: 0.22,
          yAxisID: "y1",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "top" } },
      scales: {
        x: { ticks: { maxTicksLimit: 6, autoSkip: true } },
        y: { title: { display: true, text: "Temp C" } },
        y1: {
          beginAtZero: true,
          max: 100,
          position: "right",
          grid: { drawOnChartArea: false },
          title: { display: true, text: "Rain %" },
        },
      },
    },
  });

  canvas.style.height = "280px";
}

function timelineCardSlot(hour) {
  if (hour >= 6 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

function timelineWeatherIcon(temp, rain) {
  if (rain >= 65) return "🌧";
  if (rain >= 40) return "🌦";
  if (temp >= 34) return "☀";
  return "⛅";
}

function renderForecastTimeline(predictions) {
  const container = document.getElementById("forecastTimelineContainer");
  if (!container) return;

  const rows = Array.isArray(predictions) ? predictions.slice(0, 168) : [];
  if (!rows.length) {
    container.innerHTML = `<p class="muted">${t("forecastNoData")}</p>`;
    return;
  }

  container.innerHTML = rows.map((row) => {
    const dt = new Date(row.datetime);
    const isValid = !Number.isNaN(dt.getTime());
    const dayText = isValid ? dt.toLocaleDateString([], { day: "numeric", month: "short" }) : "--";
    const timeText = isValid ? dt.toLocaleTimeString([], { hour: "numeric" }) : "--";
    const temp = Number(row.predicted_temp) || 0;
    const rain = Number(row.predicted_precip) || 0;
    const humidity = Number(row.predicted_humidity) || 0;
    const slotClass = isValid ? timelineCardSlot(dt.getHours()) : "afternoon";
    const icon = timelineWeatherIcon(temp, rain);

    return `
      <article class="timeline-card ${slotClass}">
        <p class="timeline-date">${dayText}</p>
        <p class="timeline-time">${timeText}</p>
        <p class="timeline-icon">${icon}</p>
        <p class="timeline-temp">${fmt(temp, 0, "°")}</p>
        <p class="timeline-meta">🌧 ${fmt(rain, 0, "%")} • 💧 ${fmt(humidity, 0, "%")}</p>
      </article>
    `;
  }).join("");
}

function renderAlerts(bundle) {
  const alertsList = document.getElementById("alertsList");
  const adviceBox = document.getElementById("adviceBox");
  const adviceSteps = document.getElementById("adviceSteps");
  if (!alertsList || !adviceBox || !adviceSteps) return;
  alertsList.innerHTML = "";
  adviceSteps.innerHTML = "";

  const localizeText = (input) => {
    const raw = String(input || "").trim();
    if (!raw) return "";
    if (state.lang !== "hi") return raw;

    let text = raw;
    const phraseMap = [
      [/recommended actions?/gi, "अनुशंसित कार्य"],
      [/high risk/gi, "उच्च जोखिम"],
      [/moderate risk/gi, "मध्यम जोखिम"],
      [/low risk/gi, "कम जोखिम"],
      [/risk alerts?/gi, "जोखिम अलर्ट"],
      [/heat stress/gi, "गर्मी का तनाव"],
      [/cold stress/gi, "ठंड का तनाव"],
      [/water stress/gi, "पानी की कमी का तनाव"],
      [/disease risk/gi, "रोग का जोखिम"],
      [/pest risk/gi, "कीट का जोखिम"],
      [/fungal risk/gi, "फंगल जोखिम"],
      [/bacterial disease/gi, "जीवाणु रोग"],
      [/viral disease/gi, "वायरल रोग"],
      [/leaf spot/gi, "पत्ती धब्बा"],
      [/blight/gi, "झुलसा रोग"],
      [/rust disease/gi, "रतुआ रोग"],
      [/powdery mildew/gi, "पाउडरी मिल्ड्यू"],
      [/downy mildew/gi, "डाउनी मिल्ड्यू"],
      [/fungus/gi, "फंगस"],
      [/disease/gi, "रोग"],
      [/infection/gi, "संक्रमण"],
      [/pest attack/gi, "कीट प्रकोप"],
      [/pest infestation/gi, "कीट संक्रमण"],
      [/aphids?/gi, "माहू"],
      [/whiteflies?/gi, "सफेद मक्खी"],
      [/thrips?/gi, "थ्रिप्स"],
      [/stem borer/gi, "तना छेदक"],
      [/bollworm/gi, "बॉलवर्म"],
      [/armyworm/gi, "आर्मीवर्म"],
      [/larvae/gi, "लार्वा"],
      [/pests?/gi, "कीट"],
      [/insects?/gi, "कीट"],
      [/avoid spraying/gi, "स्प्रे से बचें"],
      [/spray in evening/gi, "शाम में स्प्रे करें"],
      [/spray schedule/gi, "स्प्रे कार्यक्रम"],
      [/spray/gi, "स्प्रे"],
      [/pesticide/gi, "कीटनाशक"],
      [/insecticide/gi, "कीटनाशक"],
      [/fungicide/gi, "फफूंदनाशक"],
      [/herbicide/gi, "खरपतवारनाशक"],
      [/weed management/gi, "खरपतवार प्रबंधन"],
      [/weeds?/gi, "खरपतवार"],
      [/nutrient deficiency/gi, "पोषक तत्व की कमी"],
      [/nitrogen deficiency/gi, "नाइट्रोजन की कमी"],
      [/potassium deficiency/gi, "पोटाश की कमी"],
      [/phosphorus deficiency/gi, "फॉस्फोरस की कमी"],
      [/fertilizer/gi, "उर्वरक"],
      [/manure/gi, "खाद"],
      [/compost/gi, "कम्पोस्ट"],
      [/top dressing/gi, "ऊपरी खाद डालना"],
      [/soil dryness/gi, "मिट्टी का सूखापन"],
      [/soil moisture/gi, "मिट्टी की नमी"],
      [/soil wetness/gi, "मिट्टी में अधिक नमी"],
      [/soil health/gi, "मिट्टी का स्वास्थ्य"],
      [/mulch soil/gi, "मिट्टी में मल्च लगाएं"],
      [/mulch/gi, "मल्च"],
      [/drainage/gi, "जल निकासी"],
      [/water logging/gi, "जलभराव"],
      [/waterlogged/gi, "जलभराव"],
      [/irrigation scheduling/gi, "सिंचाई योजना"],
      [/increase irrigation/gi, "सिंचाई बढ़ाएं"],
      [/reduce irrigation/gi, "सिंचाई कम करें"],
      [/irrigation/gi, "सिंचाई"],
      [/moisture stress/gi, "नमी तनाव"],
      [/rain probability/gi, "बारिश की संभावना"],
      [/heavy rain/gi, "तेज बारिश"],
      [/light rain/gi, "हल्की बारिश"],
      [/rainfall/gi, "वर्षा"],
      [/rain/gi, "बारिश"],
      [/thunderstorm/gi, "आंधी-तूफान"],
      [/storm/gi, "तूफान"],
      [/hail/gi, "ओलावृष्टि"],
      [/humidity/gi, "आर्द्रता"],
      [/high temperature/gi, "उच्च तापमान"],
      [/temperature/gi, "तापमान"],
      [/heatwave/gi, "लू"],
      [/cold wave/gi, "शीत लहर"],
      [/frost/gi, "पाला"],
      [/wind speed/gi, "हवा की गति"],
      [/strong wind/gi, "तेज हवा"],
      [/wind/gi, "हवा"],
      [/satellite indicates/gi, "सैटेलाइट बता रहा है"],
      [/crop health/gi, "फसल स्वास्थ्य"],
      [/crop stage/gi, "फसल अवस्था"],
      [/field work/gi, "खेत का काम"],
      [/detected/gi, "पाया गया"],
      [/below threshold/gi, "निर्धारित सीमा से कम"],
      [/above threshold/gi, "निर्धारित सीमा से अधिक"],
      [/threshold/gi, "सीमा"],
      [/monitor/gi, "निगरानी रखें"],
      [/check/gi, "जांच करें"],
      [/apply/gi, "लागू करें"],
      [/recommended/gi, "अनुशंसित"],
      [/weather/gi, "मौसम"],
      [/risk/gi, "जोखिम"],
      [/alert/gi, "अलर्ट"],
      [/field/gi, "खेत"],
      [/water/gi, "पानी"],
      [/crop/gi, "फसल"],
      [/today/gi, "आज"],
      [/tomorrow/gi, "कल"],
    ];

    for (const [pattern, replacement] of phraseMap) {
      text = text.replace(pattern, replacement);
    }
    return text;
  };

  const parseAdviceSteps = (adviceRaw) => {
    const clean = String(adviceRaw || "").replace(/[*#]/g, "").trim();
    if (!clean) return [];

    const lines = clean
      .split(/\r?\n+/)
      .map((line) => line.replace(/^[-\d.)\s]+/, "").trim())
      .filter(Boolean);

    const source = lines.length > 1 ? lines : clean
      .split(/\.(\s+|$)|;\s+/)
      .map((line) => line.trim())
      .filter(Boolean);

    return source.slice(0, 5).map((step) => localizeText(step));
  };

  const alerts = bundle.alerts || [];
  if (!alerts.length) alertsList.innerHTML = `<p class='muted'>${t("noAlerts")}</p>`;

  for (const alert of alerts) {
    const div = document.createElement("div");
    const isCritical = String(alert.level || "").toLowerCase().includes("critical");
    const levelText = isCritical ? t("alertSeverityHigh") : t("alertSeverityMedium");
    const channels = Array.isArray(alert.channels) && alert.channels.length
      ? `<p class='muted alert-channels'>${t("alertChannelLabel")}: ${alert.channels.join(", ")}</p>`
      : "";
    div.className = `alert-item ${isCritical ? "critical" : ""}`;
    div.innerHTML = `
      <div class="alert-item-head">
        <strong>${localizeText(alert.title || t("alertTitleFallback"))}</strong>
        <span class="alert-level-chip ${isCritical ? "risk" : "moderate"}">${isCritical ? "🔴" : "🟡"} ${levelText}</span>
      </div>
      <p class="alert-item-msg">${localizeText(alert.msg || "")}</p>
      ${channels}
    `;
    alertsList.appendChild(div);
  }

  const adviceRaw = (bundle.advice || "").replace(/[*#]/g, "").trim();
  const adviceText = adviceRaw ? localizeText(adviceRaw) : t("adviceUnavailable");
  adviceBox.innerHTML = `<p><strong>📋 ${t("adviceQuickSummaryLabel")}:</strong></p><p>${adviceText}</p>`;

  const steps = parseAdviceSteps(bundle.advice || "");
  if (!steps.length) {
    adviceSteps.innerHTML = `<article class="advice-step-card"><strong>${t("stepLabel")} 1</strong><p>${t("adviceUnavailable")}</p></article>`;
    return;
  }

  adviceSteps.innerHTML = steps.map((step, index) => `
    <article class="advice-step-card">
      <strong>${index + 1}. ${t("stepLabel")}</strong>
      <p>${step}</p>
    </article>
  `).join("");
}

function renderMainCharts(predictions) {
  const tempCanvas = document.getElementById("tempChart");
  const humidityCanvas = document.getElementById("humidityChart");
  if (!tempCanvas || !humidityCanvas) return;
  if (typeof Chart === "undefined") return;

  const labels = predictions.slice(0, 72).map((r) => compactDateTimeLabel(r.datetime));
  const temps = predictions.slice(0, 72).map((r) => Number(r.predicted_temp) || 0);
  const humidity = predictions.slice(0, 72).map((r) => Number(r.predicted_humidity) || 0);
  const rain = predictions.slice(0, 72).map((r) => Number(r.predicted_precip) || 0);

  const tempSummary = document.getElementById("tempSummary");
  const humiditySummary = document.getElementById("humiditySummary");
  if (tempSummary && temps.length) {
    const minTemp = Math.min(...temps);
    const maxTemp = Math.max(...temps);
    tempSummary.textContent = `Expected range: ${minTemp.toFixed(1)} C to ${maxTemp.toFixed(1)} C in next 3 days.`;
  }
  if (humiditySummary && humidity.length && rain.length) {
    const avgHumidity = humidity.reduce((a, b) => a + b, 0) / humidity.length;
    const maxRain = Math.max(...rain);
    humiditySummary.textContent = `Average humidity around ${avgHumidity.toFixed(0)}%, peak rain chance ${maxRain.toFixed(0)}%.`;
  }

  if (tempChart) tempChart.destroy();
  if (humidityChart) humidityChart.destroy();

  tempChart = new Chart(tempCanvas, {
    type: "line",
    data: { labels, datasets: [{ label: "Predicted Temp (C)", data: temps, borderColor: "#e07a2d", backgroundColor: "rgba(224, 122, 45, 0.2)", fill: true, tension: 0.25 }] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "top" } },
      scales: {
        x: { ticks: { maxTicksLimit: 8, autoSkip: true, minRotation: 0, maxRotation: 0 } },
        y: { ticks: { callback: (value) => `${value} C` } },
      },
    },
  });

  humidityChart = new Chart(humidityCanvas, {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: "Humidity (%)", data: humidity, type: "line", borderColor: "#2f6f47", backgroundColor: "rgba(47, 111, 71, 0.12)", tension: 0.25, yAxisID: "y" },
        { label: "Rain Probability (%)", data: rain, type: "bar", backgroundColor: "rgba(49, 88, 139, 0.35)", borderColor: "#31588b", borderWidth: 1, yAxisID: "y1" },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "top" } },
      scales: {
        x: { ticks: { maxTicksLimit: 8, autoSkip: true, minRotation: 0, maxRotation: 0 } },
        y: { beginAtZero: true, max: 100, title: { display: true, text: "Humidity %" } },
        y1: { beginAtZero: true, max: 100, position: "right", grid: { drawOnChartArea: false }, title: { display: true, text: "Rain %" } },
      },
    },
  });

  tempCanvas.style.height = "300px";
  humidityCanvas.style.height = "300px";
}

function generateFarmerAdvice(data) {
  const tempMax = Number(data?.tempMax ?? 0);
  const rainMax = Number(data?.rainMax ?? 0);
  const humidityAvg = Number(data?.humidityAvg ?? 0);

  let status = "Good";
  let color = "good";
  let message = t("adviceGoodMessage");

  if (tempMax > 35 || rainMax > 70) {
    status = "Risk";
    color = "risk";
    if (rainMax > 70) message = t("adviceHighRainMessage");
    else message = t("adviceHeatMessage");
  } else if (tempMax > 32 || rainMax > 40 || humidityAvg > 80) {
    status = "Moderate";
    color = "moderate";
    if (rainMax > 40) message = t("adviceMedRainMessage");
    else if (humidityAvg > 80) message = t("adviceHighHumidityMessage");
    else message = t("adviceWarmMessage");
  }

  return { status, message, color };
}

function _rainText(rainMax) {
  if (rainMax > 70) return t("rainChanceHigh");
  if (rainMax > 40) return t("rainChanceMedium");
  return t("rainChanceLow");
}

function _humidityText(humidityAvg) {
  if (humidityAvg > 80) return t("humidityVeryMoist");
  if (humidityAvg > 60) return t("humidityMoist");
  return t("humidityDry");
}

function renderFarmerSummaryCards(predictions, hyperlocalForecast) {
  const tempCard = document.getElementById("tempFarmerSummary");
  const humidityCard = document.getElementById("humidityFarmerSummary");
  const hyperCard = document.getElementById("hyperlocalFarmerSummary");
  if (!tempCard || !humidityCard || !hyperCard) return;

  const rows = Array.isArray(predictions) ? predictions.slice(0, 48) : [];
  const hyperRows = Array.isArray(hyperlocalForecast) ? hyperlocalForecast.slice(0, 48) : [];

  if (!rows.length) {
    const text = t("noDataText");
    tempCard.className = "farmer-summary-card moderate";
    humidityCard.className = "farmer-summary-card moderate";
    hyperCard.className = "farmer-summary-card moderate";
    tempCard.innerHTML = `<h4>${t("farmerTodayTitle")}</h4><p>${text}</p>`;
    humidityCard.innerHTML = `<h4>${t("farmerRainHumidityTitle")}</h4><p>${text}</p>`;
    hyperCard.innerHTML = `<h4>${t("farmerCropAdviceTitle")}</h4><p>${text}</p>`;
    return;
  }

  const temps = rows.map((r) => Number(r.predicted_temp) || 0);
  const rains = rows.map((r) => Number(r.predicted_precip) || 0);
  const hums = rows.map((r) => Number(r.predicted_humidity) || 0);

  const tempMin = Math.min(...temps);
  const tempMax = Math.max(...temps);
  const rainMax = Math.max(...rains);
  const humidityAvg = hums.reduce((a, b) => a + b, 0) / hums.length;

  const mainAdvice = generateFarmerAdvice({ tempMax, rainMax, humidityAvg });
  tempCard.className = `farmer-summary-card ${mainAdvice.color}`;
  tempCard.innerHTML = `
    <h4>${t("farmerTodayTitle")}</h4>
    <p>${mainAdvice.color === "good" ? "🟢" : mainAdvice.color === "moderate" ? "🟡" : "🔴"} ${t("weatherLabel")}: ${mainAdvice.status}</p>
    <p>🌡️ ${t("tempRangeLabel")}: ${tempMin.toFixed(0)}C - ${tempMax.toFixed(0)}C</p>
    <p>🌧 ${_rainText(rainMax)}</p>
    <p>⚠ ${t("adviceLabel")}: ${mainAdvice.message}</p>
  `;

  const humidityAdvice = generateFarmerAdvice({ tempMax: tempMax - 2, rainMax, humidityAvg });
  humidityCard.className = `farmer-summary-card ${humidityAdvice.color}`;
  humidityCard.innerHTML = `
    <h4>${t("farmerRainHumidityTitle")}</h4>
    <p>${humidityAdvice.color === "good" ? "🟢" : humidityAdvice.color === "moderate" ? "🟡" : "🔴"} ${t("riskLabel")}: ${humidityAdvice.status}</p>
    <p>💧 ${_humidityText(humidityAvg)}</p>
    <p>🌧 ${_rainText(rainMax)}</p>
    <p>⚠ ${humidityAdvice.message}</p>
  `;

  const hyperTemps = hyperRows.map((r) => Number(r.temperature) || 0);
  const hyperRain = hyperRows.map((r) => Number(r.rain_probability) || 0);
  const hyperHum = hyperRows.map((r) => Number(r.humidity) || 0);
  const hyperAdvice = generateFarmerAdvice({
    tempMax: hyperTemps.length ? Math.max(...hyperTemps) : tempMax,
    rainMax: hyperRain.length ? Math.max(...hyperRain) : rainMax,
    humidityAvg: hyperHum.length ? hyperHum.reduce((a, b) => a + b, 0) / hyperHum.length : humidityAvg,
  });

  hyperCard.className = `farmer-summary-card ${hyperAdvice.color}`;
  hyperCard.innerHTML = `
    <h4>${t("farmerCropAdviceTitle")}</h4>
    <p>${hyperAdvice.color === "good" ? "🟢" : hyperAdvice.color === "moderate" ? "🟡" : "🔴"} Status: ${hyperAdvice.status}</p>
    <p>⚠ ${hyperAdvice.message}</p>
    <p>✅ ${hyperAdvice.color === "risk" ? t("actionRiskLine") : t("actionGoodLine")}</p>
  `;
}

function renderHyperLocalForecast(hyperlocalForecast) {
  const canvas = document.getElementById("hyperLocalChart");
  if (!canvas) return;
  if (typeof Chart === "undefined") return;

  const rows = Array.isArray(hyperlocalForecast) ? hyperlocalForecast.slice(0, 48) : [];
  const labels = rows.map((r) => compactDateTimeLabel(r.time));
  const temps = rows.map((r) => Number(r.temperature) || 0);
  const rain = rows.map((r) => Number(r.rain_probability) || 0);

  if (hyperLocalChart) hyperLocalChart.destroy();

  hyperLocalChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Temperature (C)",
          data: temps,
          type: "line",
          borderColor: "#e07a2d",
          backgroundColor: "rgba(224, 122, 45, 0.12)",
          yAxisID: "y",
          tension: 0.25,
        },
        {
          label: "Rain Probability (%)",
          data: rain,
          backgroundColor: "rgba(49, 88, 139, 0.35)",
          borderColor: "#31588b",
          borderWidth: 1,
          yAxisID: "y1",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "top" } },
      scales: {
        x: { ticks: { maxTicksLimit: 12, autoSkip: true, minRotation: 0, maxRotation: 0 } },
        y: { title: { display: true, text: "Temp (C)" } },
        y1: {
          beginAtZero: true,
          max: 100,
          position: "right",
          grid: { drawOnChartArea: false },
          title: { display: true, text: "Rain %" },
        },
      },
    },
  });

  canvas.style.height = "280px";
}

function setDropPinMode(enabled) {
  state.dropPinMode = Boolean(enabled);
  const toggleDropPinBtn = document.getElementById("toggleDropPinBtn");
  const dropPinHint = document.getElementById("dropPinHint");

  if (toggleDropPinBtn) {
    toggleDropPinBtn.textContent = state.dropPinMode ? "❌ Stop Pin Mode" : "📍 Enable Drop Pin";
    toggleDropPinBtn.classList.toggle("btn-primary", state.dropPinMode);
    toggleDropPinBtn.classList.toggle("btn-secondary", !state.dropPinMode);
  }

  if (dropPinHint) {
    if (!state.selectedFarmId) dropPinHint.textContent = "Select a farm first.";
    else if (state.dropPinMode) dropPinHint.textContent = "Tap on map to save a plot for this farm.";
    else dropPinHint.textContent = "Select a farm, then enable drop pin.";
  }
}

function renderPlotMarkers() {
  if (!farmMap || !plotLayerGroup) return;
  plotLayerGroup.clearLayers();

  for (const plot of state.plots) {
    const marker = L.marker([plot.latitude, plot.longitude]).addTo(plotLayerGroup);
    const popupHtml = `
      <strong>${plot.plot_name || "Plot"}</strong><br/>
      ${Number(plot.latitude).toFixed(5)}, ${Number(plot.longitude).toFixed(5)}<br/>
      <button type='button' class='btn btn-ghost' data-delete-plot='${plot.id}'>Delete Plot</button>
    `;
    marker.bindPopup(popupHtml);
    marker.on("popupopen", () => {
      const popupEl = marker.getPopup()?.getElement();
      if (!popupEl) return;
      const deleteBtn = popupEl.querySelector("[data-delete-plot]");
      if (!deleteBtn) return;
      deleteBtn.addEventListener("click", async () => {
        await deletePlot(Number(plot.id));
      });
    });
  }
}

function renderPlotsList() {
  const listEl = document.getElementById("plotList");
  if (!listEl) return;

  if (!state.selectedFarmId) {
    listEl.innerHTML = "<p class='muted'>Select a farm to manage plots.</p>";
    return;
  }

  if (!state.plots.length) {
    listEl.innerHTML = "<p class='muted'>No plots saved yet.</p>";
    return;
  }

  listEl.innerHTML = state.plots
    .map(
      (plot) => `
      <div class='plot-item'>
        <strong>${plot.plot_name || "Plot"}</strong>
        <span class='muted'>${Number(plot.latitude).toFixed(5)}, ${Number(plot.longitude).toFixed(5)}</span>
        <button type='button' class='btn btn-ghost' data-remove-plot='${plot.id}'>Delete</button>
      </div>
    `,
    )
    .join("");

  for (const btn of listEl.querySelectorAll("[data-remove-plot]")) {
    btn.addEventListener("click", async () => {
      await deletePlot(Number(btn.getAttribute("data-remove-plot")));
    });
  }
}

async function loadPlotsForSelectedFarm() {
  if (!state.selectedFarmId) {
    state.plots = [];
    renderPlotsList();
    renderPlotMarkers();
    setDropPinMode(false);
    return;
  }

  const response = await apiRequest(`/farms/${state.selectedFarmId}/plots`, { method: "GET" });
  if (!response.ok) {
    state.plots = [];
    renderPlotsList();
    renderPlotMarkers();
    return;
  }

  const data = await response.json();
  state.plots = Array.isArray(data.plots) ? data.plots : [];
  renderPlotsList();
  renderPlotMarkers();
  setDropPinMode(state.dropPinMode);
}

async function savePlotFromMap(lat, lon) {
  if (!state.selectedFarmId) {
    alert("Select a farm first.");
    return;
  }

  const plotName = window.prompt("Save Plot - Enter plot name", `Plot ${state.plots.length + 1}`);
  if (plotName === null) return;

  const payload = {
    farm_id: state.selectedFarmId,
    latitude: Number(lat),
    longitude: Number(lon),
    plot_name: String(plotName || "Plot").trim() || "Plot",
  };

  const response = await apiRequest("/farms/add_plot", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    alert("Failed to save plot.");
    return;
  }

  await loadPlotsForSelectedFarm();
}

async function deletePlot(plotId) {
  const response = await apiRequest(`/plots/${plotId}`, { method: "DELETE" });
  if (!response.ok) {
    alert("Failed to delete plot.");
    return;
  }
  await loadPlotsForSelectedFarm();
}

function renderMap(lat, lon) {
  const mapEl = document.getElementById("farmMap");
  if (!mapEl) return;

  const ndvi = state.forecastBundle?.satellite?.NDVI;
  const ringColor = ndviColor(ndvi);

  if (!farmMap) {
    farmMap = L.map("farmMap").setView([lat, lon], 10);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }).addTo(farmMap);
    farmLayerGroup = L.layerGroup().addTo(farmMap);
    plotLayerGroup = L.layerGroup().addTo(farmMap);
    farmMap.on("click", async (event) => {
      if (state.dropPinMode) {
        await savePlotFromMap(event.latlng.lat, event.latlng.lng);
        return;
      }

      const clickedLat = Number(event.latlng.lat);
      const clickedLon = Number(event.latlng.lng);
      await ensureFarmForLocation(clickedLat, clickedLon, {
        name: "Map Farm",
        crop_type: "Mixed",
        farm_size_acres: 1,
      });
    });
  }

  if (farmMarker) farmMap.removeLayer(farmMarker);
  if (ndviRing) farmMap.removeLayer(ndviRing);
  if (farmLayerGroup) farmLayerGroup.clearLayers();
  if (plotLayerGroup) plotLayerGroup.clearLayers();

  farmMarker = L.marker([lat, lon]).addTo(farmMap);
  farmMarker.bindPopup(`Farm Location<br/>${lat.toFixed(4)}, ${lon.toFixed(4)}`).openPopup();

  ndviRing = L.circle([lat, lon], { radius: 2500, color: ringColor, fillColor: ringColor, fillOpacity: 0.22 }).addTo(farmMap);

  for (const farm of state.farms) {
    const marker = L.circleMarker([farm.lat, farm.lon], {
      radius: 6,
      color: farm.id === state.selectedFarmId ? "#204f3b" : "#31588b",
      fillOpacity: 0.85,
    }).addTo(farmLayerGroup);
    marker.bindPopup(`${farm.name}<br/>${farm.crop_type} • ${farm.farm_size_acres} acres`);
  }

  renderPlotMarkers();

  farmMap.setView([lat, lon], 10);
}

function renderFarms() {
  if (!farmsList) return;
  farmsList.innerHTML = "";
  if (!state.farms.length) {
    farmsList.innerHTML = `<p class='muted'>${t("noFarms")}</p>`;
    return;
  }

  for (const farm of state.farms) {
    const cropHealth = getCropHealthInfo(state.forecastBundle || {});
    const weatherRisk = getWeatherRiskInfo(state.forecastBundle || {});
    const div = document.createElement("div");
    div.className = "farm-item";
    div.innerHTML = `
      <strong>🚜 Farm: ${farm.name}</strong>
      <div class='farm-meta'>
        <span class='muted'>📍 Farm Location: ${Number(farm.lat).toFixed(3)}, ${Number(farm.lon).toFixed(3)}</span>
        <span class='muted'>🌱 Crop: ${farm.crop_type} • ${fmt(farm.farm_size_acres, 1, " acres")}</span>
      </div>
      <div class='farm-card-status'>
        <span class='status-badge ${cropHealth.cls} farm-card-crop-status'>${cropHealth.text}</span>
        <span class='status-badge ${weatherRisk.cls} farm-card-weather-status'>${weatherRisk.text}</span>
      </div>
      <div class='farm-actions'>
        <button class='btn btn-primary' data-use-farm='${farm.id}' type='button'>${t("useBtn")}</button>
        <button class='btn btn-ghost' data-delete-farm='${farm.id}' type='button'>${t("deleteBtn")}</button>
      </div>
    `;
    farmsList.appendChild(div);
  }

  for (const btn of farmsList.querySelectorAll("[data-use-farm]")) {
    btn.addEventListener("click", async () => {
      const farmId = Number(btn.getAttribute("data-use-farm"));
      await selectFarmById(farmId);
      rebuildFarmDropdown(farmId);
    });
  }

  for (const btn of farmsList.querySelectorAll("[data-delete-farm]")) {
    btn.addEventListener("click", async () => {
      const farmId = Number(btn.getAttribute("data-delete-farm"));
      const resp = await apiRequest(`/farms/${farmId}`, { method: "DELETE" });
      if (!resp.ok) {
        alert("Farm delete failed");
        return;
      }
      alert(t("farmDeleted"));
      if (state.selectedFarmId === farmId) {
        state.selectedFarmId = null;
        state.plots = [];
        localStorage.removeItem("selectedFarmId");
      }
      await refreshFarmDropdown();
      await loadHistoryAndComparison();
      await loadPlotsForSelectedFarm();
    });
  }
}

async function loadFarms(preferredFarmId = null) {
  showActionStatus(t("loadingFarms"), "moderate");
  const response = await apiRequest("/farms", { method: "GET" });
  if (!response.ok) {
    if (farmsList) farmsList.innerHTML = "<p class='muted'>Farm list unavailable.</p>";
    if (farmSelectDropdown) {
      farmSelectDropdown.innerHTML = "<option value=''>Farm list unavailable</option>";
      farmSelectDropdown.disabled = true;
    }
    return;
  }

  const data = await response.json();
  state.farms = data.farms || [];

  if (preferredFarmId && state.farms.some((f) => Number(f.id) === Number(preferredFarmId))) {
    state.selectedFarmId = Number(preferredFarmId);
    setLocationMode("farm");
    localStorage.setItem("selectedFarmId", String(state.selectedFarmId));
  } else if (!state.selectedFarmId && state.farms.length) {
    state.selectedFarmId = Number(state.farms[0].id);
    setLocationMode("farm");
    localStorage.setItem("selectedFarmId", String(state.selectedFarmId));
  } else if (state.selectedFarmId && !state.farms.some((f) => Number(f.id) === Number(state.selectedFarmId))) {
    state.selectedFarmId = state.farms.length ? Number(state.farms[0].id) : null;
    if (state.selectedFarmId) {
      setLocationMode("farm");
      localStorage.setItem("selectedFarmId", String(state.selectedFarmId));
    }
  }

  if (!state.farms.length) {
    state.selectedFarmId = null;
    localStorage.removeItem("selectedFarmId");
  }

  renderFarms();
  rebuildFarmDropdown(preferredFarmId);
  showActionStatus(t("farmsUpdated"), "good");
}

async function loadUserFarms(preferredFarmId = null) {
  await loadFarms(preferredFarmId);
}

async function refreshFarmDropdown(preferredFarmId = null) {
  await loadUserFarms(preferredFarmId);
}


function getGeolocationErrorMessage(error) {
  if (!error || typeof error.code !== "number") {
    return "Unable to access location. Please enable GPS or enter location manually.";
  }

  if (error.code === 1) {
    return "Location permission denied. Please enable GPS or enter location manually.";
  }
  if (error.code === 2) {
    return "Location unavailable. Please try again or enter location manually.";
  }
  if (error.code === 3) {
    return "Location request timed out. Please try again or enter location manually.";
  }

  return "Unable to access location. Please enable GPS or enter location manually.";
}

async function handleDetectedLocation(lat, lon) {
  const nextLat = Number(lat);
  const nextLon = Number(lon);

  if (farmMap) {
    farmMap.setView([nextLat, nextLon], 13);
    if (gpsMarker) farmMap.removeLayer(gpsMarker);
    gpsMarker = L.marker([nextLat, nextLon]).addTo(farmMap);
    gpsMarker.bindPopup("Detected Current Location").openPopup();
  }

  const used = await ensureFarmForLocation(nextLat, nextLon, {
    name: "Current Location Farm",
    crop_type: "Mixed",
    farm_size_acres: 1,
  });
  if (!used) {
    setGpsStatus("Location detected. Farm was not created.");
    return;
  }
  showActionStatus(t("locationDetected"), "good");

  if (farmMap) {
    farmMap.setView([nextLat, nextLon], 13);
    if (gpsMarker) gpsMarker.openPopup();
  }
}

function getUserLocation() {
  if (!navigator.geolocation) {
    setGpsStatus("Unable to access location. Please enable GPS or enter location manually.");
    showActionStatus("Unable to access location. Please enable GPS.", "risk");
    return;
  }

  setGpsStatus("Detecting your location...");
  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const lat = Number(position.coords.latitude);
        const lon = Number(position.coords.longitude);
        await handleDetectedLocation(lat, lon);
        setGpsStatus("Location detected.");
        showActionStatus(t("locationDetected"), "good");
      } catch (_err) {
        setGpsStatus("Location detected, but farm save was not completed.");
        showActionStatus("Location detected but farm was not saved.", "moderate");
      }
    },
    (error) => {
      setGpsStatus(getGeolocationErrorMessage(error));
      showActionStatus(getGeolocationErrorMessage(error), "risk");
    },
    {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 60000,
    },
  );
}

async function loadPresets() {
  if (!statePresetSelect || !districtPresetSelect) return;
  const response = await fetch("/locations/presets");
  if (!response.ok) return;

  const data = await response.json();
  state.presets = data.states || {};

  statePresetSelect.innerHTML = '<option value="">Select State</option>';
  for (const stateName of Object.keys(state.presets)) {
    const opt = document.createElement("option");
    opt.value = stateName;
    opt.textContent = stateName;
    statePresetSelect.appendChild(opt);
  }
}

function onStatePresetChange() {
  if (!statePresetSelect || !districtPresetSelect) return;
  districtPresetSelect.innerHTML = '<option value="">Select District/City</option>';
  const selectedState = statePresetSelect.value;
  const rows = state.presets[selectedState] || [];

  for (const row of rows) {
    const opt = document.createElement("option");
    opt.value = JSON.stringify(row);
    opt.textContent = row.name;
    districtPresetSelect.appendChild(opt);
  }

  districtPresetSelect.disabled = rows.length === 0;
}

async function applyPresetSelection() {
  if (!districtPresetSelect || !latInput || !lonInput) return;
  if (!districtPresetSelect.value) return;
  const row = JSON.parse(districtPresetSelect.value);

  const lat = Number(row.lat);
  const lon = Number(row.lon);
  latInput.value = lat;
  lonInput.value = lon;
  await ensureFarmForLocation(lat, lon, {
    name: `${row.name} Farm`,
    crop_type: "Mixed",
    farm_size_acres: 1,
  });
}

async function searchLocations() {
  if (!locationSearchInput || !locationResults || !latInput || !lonInput) return;
  const q = locationSearchInput.value.trim();
  locationResults.innerHTML = "";
  if (q.length < 2) return;

  const response = await fetch(`/locations/search?q=${encodeURIComponent(q)}`);
  if (!response.ok) return;

  const data = await response.json();
  const results = data.results || [];

  if (!results.length) {
    locationResults.innerHTML = "<p style='margin:0;'>No locations found.</p>";
    return;
  }

  for (const item of results) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "location-item";
    btn.textContent = `${item.label} (${Number(item.lat).toFixed(3)}, ${Number(item.lon).toFixed(3)})`;
    btn.addEventListener("click", async () => {
      const lat = Number(item.lat);
      const lon = Number(item.lon);
      latInput.value = lat;
      lonInput.value = lon;
      locationResults.innerHTML = "";
      await ensureFarmForLocation(lat, lon, {
        name: `${item.label.split(",")[0]} Farm`,
        crop_type: "Mixed",
        farm_size_acres: 1,
      });
    });
    locationResults.appendChild(btn);
  }
}

async function loadForecast() {
  const firstLoad = !state.forecastBundle;
  if (firstLoad) setLoading(true);
  showActionStatus(t("loadingData"), "moderate");
  const payload = { include_raw_weather: true };
  if (state.locationMode === "farm" && state.selectedFarmId) payload.farm_id = state.selectedFarmId;
  else {
    payload.lat = state.lat;
    payload.lon = state.lon;
  }

  try {
    const response = await apiRequest("/forecast", { method: "POST", body: JSON.stringify(payload) });
    
    if (response.status === 401) {
      console.warn("Forecast: User not authenticated (401). Redirecting to login.");
      window.location.replace("/login");
      return;
    }
    
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`API error ${response.status}: ${text || "Failed to load forecast"}`);
    }

    const bundle = await response.json();
    state.forecastBundle = bundle;
    state.lat = Number(bundle.lat || state.lat);
    state.lon = Number(bundle.lon || state.lon);
    if (latInput) latInput.value = state.lat;
    if (lonInput) lonInput.value = state.lon;

    const predictions = bundle.predictions || [];
    renderMetrics(bundle);
    renderFarmerSummaryCards(predictions, bundle.hyperlocal_forecast || []);
    renderForecastCards(predictions);
    renderForecastQuickChart(predictions);
    renderForecastTimeline(predictions);
    renderForecastTable(predictions);
    renderAlerts(bundle);
    renderStatusIndicators(bundle);
    updateFarmCardStatusBadges();
    renderMainCharts(predictions);
    renderHyperLocalForecast(bundle.hyperlocal_forecast || []);
    renderMap(state.lat, state.lon);
    updateLastUpdated(new Date());
    localStorage.setItem("lastUpdatedAt", new Date().toISOString());
    showActionStatus(t("weatherUpdated"), "good");
  } catch (err) {
    console.error("Forecast load error:", err);
    const container = document.getElementById("forecastCardContainer");
    if (container) {
      container.innerHTML = `<p style="color: red; padding: 20px;">⚠️ Unable to load forecast data. Error: ${err.message}</p>`;
    }
    showActionStatus("Forecast unavailable: " + err.message, "error");
  } finally {
    if (firstLoad) setLoading(false);
  }
}

function drawHistoryChart(historyRows) {
  const historyCanvas = document.getElementById("historyChart");
  if (!historyCanvas) return;
  if (typeof Chart === "undefined") return;

  const labels = historyRows.map((r) => new Date(r.captured_at).toLocaleString());
  const temps = historyRows.map((r) => Number(r.max_pred_temp) || 0);
  const ndvi = historyRows.map((r) => Number(r.ndvi) || 0);

  if (historyChart) historyChart.destroy();

  historyChart = new Chart(historyCanvas, {
    type: "line",
    data: {
      labels,
      datasets: [
        { label: "Max Temp (C)", data: temps, borderColor: "#e07a2d", tension: 0.2 },
        { label: "NDVI", data: ndvi, borderColor: "#2f6f47", tension: 0.2 },
      ],
    },
    options: { responsive: true, maintainAspectRatio: false },
  });
}

function drawComparisonChart(series) {
  const compareCanvas = document.getElementById("comparisonChart");
  if (!compareCanvas) return;
  if (typeof Chart === "undefined") return;

  if (comparisonChart) comparisonChart.destroy();

  const datasets = [];
  let labels = [];
  const colors = ["#2f6f47", "#31588b", "#e07a2d", "#c74431", "#7e57c2"];

  series.forEach((row, idx) => {
    const history = row.history || [];
    if (!labels.length) labels = history.map((h) => new Date(h.captured_at).toLocaleDateString());
    datasets.push({
      label: row.farm?.name || `Farm ${idx + 1}`,
      data: history.map((h) => Number(h.max_pred_temp) || 0),
      borderColor: colors[idx % colors.length],
      tension: 0.2,
    });
  });

  comparisonChart = new Chart(compareCanvas, {
    type: "line",
    data: { labels, datasets },
    options: { responsive: true, maintainAspectRatio: false },
  });
}

function renderInsightsAlternatives(historyRows, comparisonSeries) {
  const historySummary = document.getElementById("historyFarmerSummary");
  const comparisonSummary = document.getElementById("comparisonFarmerSummary");
  if (!historySummary || !comparisonSummary) return;

  const history = Array.isArray(historyRows) ? historyRows : [];
  const series = Array.isArray(comparisonSeries) ? comparisonSeries : [];

  if (!history.length) {
    historySummary.className = "insight-summary-card moderate";
    historySummary.innerHTML = `<p>${t("insightNoData")}</p>`;
  } else {
    const latest = history[history.length - 1] || {};
    const latestTemp = Number(latest.max_pred_temp) || 0;
    const latestNdvi = Number(latest.ndvi);
    const ndviState = !Number.isFinite(latestNdvi)
      ? t("insightNoData")
      : latestNdvi >= 0.55
        ? t("insightNdviGood")
        : latestNdvi >= 0.35
          ? t("insightNdviModerate")
          : t("insightNdviRisk");

    let tone = "good";
    let statusText = t("insightHistoryStatusGood");
    let actionText = t("insightHistoryActionGood");

    if (latestTemp > 35 || (Number.isFinite(latestNdvi) && latestNdvi < 0.35)) {
      tone = "risk";
      statusText = t("insightHistoryStatusRisk");
      actionText = t("insightHistoryActionRisk");
    } else if (latestTemp > 30 || (Number.isFinite(latestNdvi) && latestNdvi < 0.55)) {
      tone = "moderate";
      statusText = t("insightHistoryStatusModerate");
      actionText = t("insightHistoryActionModerate");
    }

    historySummary.className = `insight-summary-card ${tone}`;
    historySummary.innerHTML = `
      <p><strong>${statusText}</strong></p>
      <p><span class="insight-line-badge">🌡 ${t("insightBadgeTemp")}</span> ${t("insightTempNow")}: ${fmt(latestTemp, 1, " C")}</p>
      <p><span class="insight-line-badge">🌱 ${t("insightBadgeCrop")}</span> ${t("insightNdviNow")}: ${Number.isFinite(latestNdvi) ? latestNdvi.toFixed(2) : "--"} (${ndviState})</p>
      <p><span class="insight-line-badge">⚠ ${t("insightBadgeDecision")}</span> ${actionText}</p>
    `;
  }

  if (!series.length) {
    comparisonSummary.className = "insight-summary-card moderate";
    comparisonSummary.innerHTML = `<p>${t("insightNoData")}</p>`;
    return;
  }

  const selectedId = Number(state.selectedFarmId || 0);
  const tempRows = [];
  for (const row of series) {
    const historySet = Array.isArray(row.history) ? row.history : [];
    const latestPoint = historySet.length ? historySet[historySet.length - 1] : null;
    if (!latestPoint) continue;
    tempRows.push({
      id: Number(row?.farm?.id || 0),
      name: row?.farm?.name || "Farm",
      temp: Number(latestPoint.max_pred_temp) || 0,
    });
  }

  if (!tempRows.length) {
    comparisonSummary.className = "insight-summary-card moderate";
    comparisonSummary.innerHTML = `<p>${t("insightNoData")}</p>`;
    return;
  }

  const selectedFarm = tempRows.find((r) => Number(r.id) === selectedId) || tempRows[0];
  const avgTemp = tempRows.reduce((sum, r) => sum + r.temp, 0) / tempRows.length;
  const diff = selectedFarm.temp - avgTemp;

  let tone = "good";
  let compareText = t("insightCompareSimilar");
  let actionText = t("insightCompareActionSimilar");

  if (diff > 1.2) {
    tone = "risk";
    compareText = t("insightCompareHigher");
    actionText = t("insightCompareActionHigher");
  } else if (diff < -1.2) {
    tone = "good";
    compareText = t("insightCompareLower");
    actionText = t("insightCompareActionLower");
  } else {
    tone = "moderate";
  }

  comparisonSummary.className = `insight-summary-card ${tone}`;
  comparisonSummary.innerHTML = `
    <p><strong>${compareText}</strong></p>
    <p><span class="insight-line-badge">🌡 ${t("insightBadgeTemp")}</span> ${t("insightCompareYourTemp")}: ${fmt(selectedFarm.temp, 1, " C")}</p>
    <p><span class="insight-line-badge">📊 ${t("insightBadgeCompare")}</span> ${t("insightCompareNearbyAvg")}: ${fmt(avgTemp, 1, " C")}</p>
    <p><span class="insight-line-badge">⚠ ${t("insightBadgeDecision")}</span> ${actionText}</p>
  `;
}

async function loadHistoryAndComparison() {
  if (!state.selectedFarmId) {
    state.historyRows = [];
    state.comparisonSeries = [];
    renderInsightsAlternatives(state.historyRows, state.comparisonSeries);
    if (historyChart) historyChart.destroy();
    if (comparisonChart) comparisonChart.destroy();
    return;
  }

  const historyResp = await apiRequest(`/farms/${state.selectedFarmId}/history?limit=60`, { method: "GET" });
  if (historyResp.ok) {
    const historyData = await historyResp.json();
    const historyRows = historyData.history || [];
    state.historyRows = historyRows;
    if (historyRows.length) drawHistoryChart(historyRows);
    else if (historyChart) historyChart.destroy();
  } else {
    state.historyRows = [];
  }

  const compareIds = state.farms.slice(0, 4).map((f) => f.id);
  if (!compareIds.length) {
    if (comparisonChart) comparisonChart.destroy();
    return;
  }

  const compareResp = await apiRequest("/farms/compare", {
    method: "POST",
    body: JSON.stringify({ farm_ids: compareIds, limit: 30 }),
  });

  if (compareResp.ok) {
    const compareData = await compareResp.json();
    state.comparisonSeries = compareData.series || [];
    drawComparisonChart(state.comparisonSeries);
  } else {
    state.comparisonSeries = [];
  }

  renderInsightsAlternatives(state.historyRows, state.comparisonSeries);
}

async function loadFarmSettings() {
  const ruleMaxTemp = document.getElementById("ruleMaxTemp");
  if (!ruleMaxTemp) return;

  if (!state.selectedFarmId) {
    if (settingsMsg) settingsMsg.textContent = "";
    return;
  }

  const response = await apiRequest(`/farms/${state.selectedFarmId}/settings`, { method: "GET" });
  if (!response.ok) {
    if (settingsMsg) settingsMsg.textContent = "Settings unavailable";
    return;
  }

  const data = await response.json();
  const rule = data.rule || {};
  const channels = data.channels || {};

  document.getElementById("ruleMaxTemp").value = rule.max_temp_threshold ?? 38;
  document.getElementById("ruleMinNdvi").value = rule.min_ndvi_threshold ?? 0.35;
  document.getElementById("ruleMinSoil").value = rule.min_soil_moisture_threshold ?? 0.2;
  document.getElementById("ruleMaxWind").value = rule.max_wind_threshold ?? 28;
  document.getElementById("ruleMaxRain").value = rule.max_precip_threshold ?? 75;
  document.getElementById("ruleEnabled").checked = Boolean(rule.is_enabled);

  document.getElementById("channelWhatsappEnabled").checked = Boolean(channels.whatsapp_enabled);
  document.getElementById("channelSmsEnabled").checked = Boolean(channels.sms_enabled);
  document.getElementById("channelEmailEnabled").checked = Boolean(channels.email_enabled);
  document.getElementById("channelWhatsappNumber").value = channels.whatsapp_number || "";
  document.getElementById("channelSmsNumber").value = channels.sms_number || "";
  document.getElementById("channelEmailAddress").value = channels.email_address || "";
}

async function saveFarmSettings(event) {
  event.preventDefault();
  const ruleMaxTemp = document.getElementById("ruleMaxTemp");
  if (!ruleMaxTemp) return;

  if (!state.selectedFarmId) {
    if (settingsMsg) settingsMsg.textContent = "Select a farm first.";
    return;
  }

  const payload = {
    rule: {
      max_temp_threshold: Number(document.getElementById("ruleMaxTemp").value || 38),
      min_ndvi_threshold: Number(document.getElementById("ruleMinNdvi").value || 0.35),
      min_soil_moisture_threshold: Number(document.getElementById("ruleMinSoil").value || 0.2),
      max_wind_threshold: Number(document.getElementById("ruleMaxWind").value || 28),
      max_precip_threshold: Number(document.getElementById("ruleMaxRain").value || 75),
      is_enabled: document.getElementById("ruleEnabled").checked,
    },
    channels: {
      whatsapp_enabled: document.getElementById("channelWhatsappEnabled").checked,
      sms_enabled: document.getElementById("channelSmsEnabled").checked,
      email_enabled: document.getElementById("channelEmailEnabled").checked,
      whatsapp_number: document.getElementById("channelWhatsappNumber").value.trim(),
      sms_number: document.getElementById("channelSmsNumber").value.trim(),
      email_address: document.getElementById("channelEmailAddress").value.trim(),
    },
  };

  const response = await apiRequest(`/farms/${state.selectedFarmId}/settings`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

  if (settingsMsg) settingsMsg.textContent = response.ok ? t("saveOk") : t("saveFail");
}

function applyRecommendedAlertInputs(recommendation = null) {
  const rule = recommendation?.recommended_rule || {};
  const channels = recommendation?.recommended_channels || {};

  document.getElementById("ruleMaxTemp").value = Number(rule.max_temp_threshold ?? 38);
  document.getElementById("ruleMinNdvi").value = Number(rule.min_ndvi_threshold ?? 0.35);
  document.getElementById("ruleMinSoil").value = Number(rule.min_soil_moisture_threshold ?? 0.2);
  document.getElementById("ruleMaxWind").value = Number(rule.max_wind_threshold ?? 28);
  document.getElementById("ruleMaxRain").value = Number(rule.max_precip_threshold ?? 75);
  document.getElementById("ruleEnabled").checked = true;

  document.getElementById("channelWhatsappEnabled").checked = Boolean(channels.whatsapp_enabled ?? true);
  document.getElementById("channelSmsEnabled").checked = Boolean(channels.sms_enabled ?? false);
  document.getElementById("channelEmailEnabled").checked = Boolean(channels.email_enabled ?? true);

  const username = String(state.username || "farmer").trim().toLowerCase();
  const safeUser = username.replace(/[^a-z0-9._-]/g, "") || "farmer";
  const suggestedEmail = safeUser.includes("@") ? safeUser : `${safeUser}@example.com`;

  const whatsappEl = document.getElementById("channelWhatsappNumber");
  const smsEl = document.getElementById("channelSmsNumber");
  const emailEl = document.getElementById("channelEmailAddress");

  if (whatsappEl && !String(whatsappEl.value || "").trim()) whatsappEl.value = "+91";
  if (smsEl && !String(smsEl.value || "").trim()) smsEl.value = "+91";
  if (emailEl && !String(emailEl.value || "").trim()) emailEl.value = suggestedEmail;
}

async function fetchFarmSettingRecommendation() {
  if (!state.selectedFarmId) return null;
  const response = await apiRequest(`/farms/${state.selectedFarmId}/settings/recommendations`, { method: "GET" });
  if (!response.ok) return null;
  try {
    return await response.json();
  } catch (_err) {
    return null;
  }
}

async function quickSetupAlerts() {
  if (!state.selectedFarmId) {
    if (settingsMsg) settingsMsg.textContent = "Select a farm first.";
    return;
  }

  const recommendation = await fetchFarmSettingRecommendation();
  applyRecommendedAlertInputs(recommendation);
  const form = document.getElementById("settingsForm");
  if (form) {
    form.requestSubmit();
  }

  if (settingsMsg) {
    const rationale = String(recommendation?.rationale || "").trim();
    settingsMsg.textContent = rationale
      ? `${t("settingsSmartApplied")} (${rationale})`
      : t("settingsQuickApplied");
  }
}

async function sendTestAlertNow() {
  if (!state.selectedFarmId) {
    if (settingsMsg) settingsMsg.textContent = "Select a farm first.";
    return;
  }

  const response = await apiRequest(`/farms/${state.selectedFarmId}/alerts/test`, {
    method: "POST",
    body: JSON.stringify({
      message: `Demo alert from AgroCast at ${new Date().toLocaleString()}`,
    }),
  });

  if (!response.ok) {
    let detail = t("testAlertFailed");
    try {
      const data = await response.json();
      detail = data.detail || detail;
    } catch (_err) {
      // Keep default error text when response is not JSON.
    }
    if (settingsMsg) settingsMsg.textContent = detail;
    return;
  }

  if (settingsMsg) settingsMsg.textContent = t("testAlertQueued");
  await loadDeliveryLogs();
}

async function loadDeliveryLogs() {
  const body = document.getElementById("deliveryLogsBody");
  if (!body) return;

  body.innerHTML = "";
  if (!state.selectedFarmId) {
    body.innerHTML = "<tr><td colspan='4'>Select a farm to view delivery logs.</td></tr>";
    return;
  }

  const response = await apiRequest(`/farms/${state.selectedFarmId}/delivery-logs?limit=25`, { method: "GET" });
  if (!response.ok) {
    body.innerHTML = "<tr><td colspan='4'>Delivery logs unavailable.</td></tr>";
    return;
  }

  const data = await response.json();
  const rows = data.logs || [];
  if (!rows.length) {
    body.innerHTML = "<tr><td colspan='4'>No delivery logs yet.</td></tr>";
    return;
  }

  for (const row of rows) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${new Date(row.created_at).toLocaleString()}</td>
      <td>${row.channel}</td>
      <td>${row.status}</td>
      <td>${row.detail || ""}</td>
    `;
    body.appendChild(tr);
  }
}

async function loadAdminUsers() {
  const body = document.getElementById("usersBody");
  if (!body) return;
  body.innerHTML = "";

  const response = await apiRequest("/admin/users", { method: "GET" });
  if (!response.ok) {
    body.innerHTML = "<tr><td colspan='4'>Failed to fetch users. Admin permission required.</td></tr>";
    return;
  }

  const data = await response.json();
  for (const user of data.users || []) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${user.username}</td>
      <td>${user.name}</td>
      <td>${user.role}</td>
      <td>
        <select data-username="${user.username}" class="role-select">
          <option value="farmer" ${user.role === "farmer" ? "selected" : ""}>farmer</option>
          <option value="admin" ${user.role === "admin" ? "selected" : ""}>admin</option>
        </select>
      </td>
    `;
    body.appendChild(tr);
  }

  for (const select of body.querySelectorAll(".role-select")) {
    select.addEventListener("change", async (event) => {
      const username = event.target.getAttribute("data-username");
      const role = event.target.value;
      const resp = await apiRequest(`/admin/users/${username}/role`, { method: "PATCH", body: JSON.stringify({ role }) });
      if (resp.ok) await loadAdminUsers();
    });
  }
}

if (loginModeBtn) loginModeBtn.addEventListener("click", () => setMode("login"));
if (signupModeBtn) signupModeBtn.addEventListener("click", () => setMode("signup"));

const langEnBtn = document.getElementById("langEnBtn");
const langHiBtn = document.getElementById("langHiBtn");
if (langEnBtn) langEnBtn.addEventListener("click", () => setLanguage("en"));
if (langHiBtn) langHiBtn.addEventListener("click", () => setLanguage("hi"));

if (authForm) authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const username = document.getElementById("usernameInput").value.trim();
  const password = document.getElementById("passwordInput").value.trim();
  const name = document.getElementById("nameInput").value.trim();

  if (!username || !password) {
    if (authMsg) authMsg.textContent = "Username and password are required.";
    return;
  }

  try {
    if (state.mode === "signup") {
      const signupResp = await fetch("/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name || username, username, password, role: "farmer" }),
      });

      if (!signupResp.ok) {
        if (authMsg) authMsg.textContent = `Signup failed: ${await signupResp.text()}`;
        return;
      }

      if (authMsg) authMsg.textContent = t("loginNow");
      setMode("login");
      return;
    }

    const loginResp = await fetch("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!loginResp.ok) {
      if (authMsg) authMsg.textContent = `Login failed: ${await loginResp.text()}`;
      return;
    }

    setAuthSession(await loginResp.json());
    window.location.href = "/app/dashboard";
  } catch (error) {
    if (authMsg) authMsg.textContent = `Request failed: ${error.message}`;
  }
});

const locationForm = document.getElementById("locationForm");
if (locationForm) locationForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const lat = Number(latInput?.value);
  const lon = Number(lonInput?.value);

  try {
    await ensureFarmForLocation(lat, lon, {
      name: "Manual Location Farm",
      crop_type: "Mixed",
      farm_size_acres: 1,
    });
  } catch (error) {
    alert(`Forecast load failed: ${error.message}`);
  }
});

const locationSearchBtn = document.getElementById("locationSearchBtn");
if (locationSearchBtn) locationSearchBtn.addEventListener("click", searchLocations);

const applyPresetBtn = document.getElementById("applyPresetBtn");
if (applyPresetBtn) applyPresetBtn.addEventListener("click", async () => {
  await applyPresetSelection();
  showActionStatus(t("weatherUpdated"), "good");
});

if (farmCreateForm) {
  farmCreateForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!state.pendingFarmModal) return;

    const name = String(farmModalNameInput?.value || "").trim();
    const cropType = String(farmModalCropInput?.value || "").trim();
    const farmSize = Number(farmModalSizeInput?.value || 0);

    if (name.length < 2 || !cropType || !Number.isFinite(farmSize) || farmSize <= 0) {
      if (farmModalError) {
        farmModalError.hidden = false;
        farmModalError.textContent = t("farmCreatePromptRequired");
      }
      return;
    }

    resolveFarmCreateModal({
      save: true,
      name,
      crop_type: cropType,
      farm_size_acres: Math.max(farmSize, 0.1),
    });
  });
}

if (farmModalCancelBtn) {
  farmModalCancelBtn.addEventListener("click", () => {
    resolveFarmCreateModal({ save: false });
  });
}

if (farmCreateModal) {
  farmCreateModal.addEventListener("click", (event) => {
    if (event.target === farmCreateModal) resolveFarmCreateModal({ save: false });
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.pendingFarmModal) {
    resolveFarmCreateModal({ save: false });
  }
  if (event.key === "Escape") closeProfileMenu();
});

const settingsForm = document.getElementById("settingsForm");
if (settingsForm) settingsForm.addEventListener("submit", saveFarmSettings);
const quickSetupAlertsBtn = document.getElementById("quickSetupAlertsBtn");
if (quickSetupAlertsBtn) quickSetupAlertsBtn.addEventListener("click", quickSetupAlerts);
const sendTestAlertBtn = document.getElementById("sendTestAlertBtn");
if (sendTestAlertBtn) sendTestAlertBtn.addEventListener("click", sendTestAlertNow);

if (statePresetSelect) statePresetSelect.addEventListener("change", onStatePresetChange);

if (locationSearchInput) locationSearchInput.addEventListener("keydown", async (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    await searchLocations();
  }
});

for (const navBtn of document.querySelectorAll(".nav-btn")) {
  navBtn.addEventListener("click", () => {
    const navWrap = document.getElementById("navWrap");
    const navToggleBtn = document.getElementById("navToggleBtn");
    if (navWrap) navWrap.classList.remove("open");
    if (navToggleBtn) navToggleBtn.setAttribute("aria-expanded", "false");
    toggleFarmSidebar(false);
    goToPage(navBtn.dataset.tab);
  });
}

const navToggleBtn = document.getElementById("navToggleBtn");
const navWrap = document.getElementById("navWrap");
if (navToggleBtn && navWrap) {
  navToggleBtn.addEventListener("click", () => {
    const nextOpen = !navWrap.classList.contains("open");
    navWrap.classList.toggle("open", nextOpen);
    navToggleBtn.setAttribute("aria-expanded", String(nextOpen));
  });
}

if (profileMenuToggleBtn) {
  profileMenuToggleBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleProfileMenu();
  });
}

if (profileDropdown) {
  profileDropdown.addEventListener("click", (event) => {
    event.stopPropagation();
  });
}

document.addEventListener("click", (event) => {
  if (!profileMenu) return;
  if (!profileMenu.contains(event.target)) closeProfileMenu();
});

if (farmSidebarToggleBtn) {
  farmSidebarToggleBtn.addEventListener("click", () => {
    toggleFarmSidebar();
    setActiveMobileNav(currentRoutePage());
  });
}

const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) logoutBtn.addEventListener("click", () => {
  closeProfileMenu();
  doLogout();
});
const loadUsersBtn = document.getElementById("loadUsersBtn");
if (loadUsersBtn) loadUsersBtn.addEventListener("click", loadAdminUsers);

const gpsBtn = document.getElementById("gpsBtn");
if (gpsBtn) gpsBtn.addEventListener("click", getUserLocation);

const hearInstructionsBtn = document.getElementById("hearInstructionsBtn");
if (hearInstructionsBtn) hearInstructionsBtn.addEventListener("click", hearInstructions);

const mapLocateBtn = document.getElementById("mapLocateBtn");
if (mapLocateBtn) mapLocateBtn.addEventListener("click", getUserLocation);

for (const btn of document.querySelectorAll(".mobile-nav-btn")) {
  btn.addEventListener("click", () => {
    const target = btn.getAttribute("data-mobile-nav");
    if (target === "farms") {
      toggleFarmSidebar(true);
      const farmsTitle = document.getElementById("farmsTitle");
      if (farmsTitle) farmsTitle.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveMobileNav("dashboard");
      return;
    }

    if (target) {
      goToPage(target);
    }
  });
}

if (farmSelectDropdown) {
  farmSelectDropdown.addEventListener("change", async (event) => {
    const farmId = Number(event.target.value || 0);
    if (!farmId) return;
    try {
      await selectFarmById(farmId);
    } catch (_err) {
      setGpsStatus("Unable to load selected farm. Please try again.");
    }
  });
}

const toggleDropPinBtn = document.getElementById("toggleDropPinBtn");
if (toggleDropPinBtn) {
  toggleDropPinBtn.addEventListener("click", () => {
    if (!state.selectedFarmId) {
      alert("Select a farm first.");
      return;
    }
    setDropPinMode(!state.dropPinMode);
  });
}

(async function init() {
  const path = window.location.pathname;
  const isLoginPath = path === "/login";
  const isAppPath = path.startsWith("/app/");

  setLanguage(state.lang);
  setMode("login");

  if (isLoginPath && state.accessToken && state.username) {
    window.location.replace("/app/dashboard");
    return;
  }

  if (!isLoginPath && !isAppPath) {
    window.location.replace("/login");
    return;
  }

  // CHECK AUTHENTICATION FIRST before showing app view
  if (!state.accessToken || !state.username) {
    if (isAppPath) {
      console.log("No valid token/username found on app path. Redirecting to login.");
      window.location.replace("/login");
      return;
    }
    showAuth();
    return;
  }

  // Only show app view if authenticated
  if (isAppPath) {
    if (authView) authView.hidden = true;
    if (appView) appView.hidden = false;
  }

  showApp();
  updateLastUpdated(localStorage.getItem("lastUpdatedAt") || "");
  syncRouteVisibility();
  switchTab(currentRoutePage());
  if (String(window.location.hash || "") === "#farmsTitle") toggleFarmSidebar(true);
  await initAssistantChat();
  try {
    await loadPresets();
    await loadFarms();
    await loadForecast();
    await loadHistoryAndComparison();
    await loadFarmSettings();
    await loadDeliveryLogs();
    await loadPlotsForSelectedFarm();
    setDropPinMode(false);

    if (refreshTimer) clearInterval(refreshTimer);
    if (currentRoutePage() !== "forecast") {
      refreshTimer = setInterval(async () => {
        if (document.hidden) return;
        try {
          await loadForecast();
          await loadHistoryAndComparison();
          await loadDeliveryLogs();
          localStorage.setItem("lastUpdatedAt", new Date().toISOString());
        } catch (_err) {
          // Keep background refresh silent to avoid disrupting farmer workflow.
        }
      }, state.autoRefreshMs);
    }
  } catch (_error) {
    const statusEl = document.getElementById("settingsMsg") || document.getElementById("authMsg");
    if (statusEl) statusEl.textContent = "Some data could not be loaded. Please refresh.";
  }
})();

window.addEventListener("pageshow", () => {
  if (String(window.location.pathname || "").startsWith("/app/")) {
    // Only show app if user is authenticated
    if (state.accessToken && state.username) {
      if (authView) authView.hidden = true;
      if (appView) appView.hidden = false;
    } else {
      window.location.replace("/login");
      return;
    }
  }
  syncRouteVisibility();
  toggleFarmSidebar(false);
});

window.addEventListener("resize", () => {
  toggleFarmSidebar(false);
});

window.addEventListener("error", () => {
  if (String(window.location.pathname || "").startsWith("/app/")) {
    // Only show app if user is authenticated
    if (state.accessToken && state.username) {
      if (authView) authView.hidden = true;
      if (appView) appView.hidden = false;
      syncRouteVisibility();
    }
  }
});
