// screens/WeatherAIAnalyzer.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Linking,
  Modal,
  TextInput,
  FlatList,
  Image,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import { supabase } from '../supabase';
import FarmingAI from '../ai/farmingai';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const isSmallScreen = screenWidth < 375;
const isTablet = screenWidth > 768;

// Translations object
const translations = {
  en: {
    location: 'Location',
    activeGrowth: 'Active Growth',
    humidity: 'Humidity',
    rain: 'Rain',
    wind: 'Wind',
    soilMoist: 'Soil Moisture',
    todaysOverview: "Today's Overview",
    soilHealthAnalysis: 'Soil Health Analysis',
    moistureLevel: 'Moisture Level',
    aiFarmingAdvisor: 'AI Farming Advisor',
    regionalAgriculturalNews: 'Regional Agricultural News',
    currentCrop: 'Current Crop',
    nitrogen: 'Nitrogen',
    phosphorus: 'Phosphorus',
    potassium: 'Potassium',
    feelsLike: 'Feels Like',
    uvIndex: 'UV Index',
    visibility: 'Visibility',
    pressure: 'Pressure',
    moderate: 'Moderate',
    editSoilData: 'Edit Soil Data',
    save: 'Save',
    cancel: 'Cancel',
    analyzing: 'Analyzing farm conditions...',
    enterSoilData: 'Enter Your Soil Test Results',
    phLevel: 'pH Level',
    moisturePercentage: 'Moisture %',
    nitrogenLevel: 'Nitrogen Level',
    phosphorusLevel: 'Phosphorus Level',
    potassiumLevel: 'Potassium Level',
    soilType: 'Soil Type',
    loamy: 'Loamy',
    clay: 'Clay',
    sandy: 'Sandy',
    alluvial: 'Alluvial',
    black: 'Black',
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    selectCrop: 'Select Crop',
    daysSincePlanting: 'Days Since Planting',
    update: 'Update',
    farmingTips: 'Farming Tips',
    watchVideos: 'Watch Videos',
    readArticles: 'Read Articles',
    recommended: 'Recommended',
    fetchingLocation: 'Fetching location...',
    noSoilData: 'No soil data available. Please add soil data for analysis.',
    cultivation: 'Cultivation',
    rainwater: 'Rainwater Management',
    heatManagement: 'Heat Stress Management',
    soilManagement: 'Soil Management',
    organicFarming: 'Organic Farming',
    uploadReport: 'Upload Soil Test Report',
    takePhoto: 'Take Photo',
    chooseFromGallery: 'Choose from Gallery',
    manualEntry: 'Manual Entry',
    analyzingReport: 'Analyzing your soil test report...',
    reportUploaded: 'Report uploaded successfully!',
    uploadFailed: 'Failed to upload report',
    extractFromReport: 'Extract data from report',
    enterManually: 'Enter data manually',
    soilTestResults: 'Soil Test Results',
    uploadImage: 'Upload Image/PDF',
    or: 'OR',
    addSoilData: 'Add Soil Data',
    viewSoilReport: 'View Soil Report',
    language: 'Language',
    english: 'English',
    hindi: 'Hindi',
    odia: 'Odia',
    telugu: 'Telugu',
  },
  hi: {
    location: 'स्थान',
    activeGrowth: 'सक्रिय वृद्धि',
    humidity: 'नमी',
    rain: 'बारिश',
    wind: 'हवा',
    soilMoist: 'मिट्टी की नमी',
    todaysOverview: 'आज का अवलोकन',
    soilHealthAnalysis: 'मिट्टी स्वास्थ्य विश्लेषण',
    moistureLevel: 'नमी स्तर',
    aiFarmingAdvisor: 'एआई खेती सलाहकार',
    regionalAgriculturalNews: 'क्षेत्रीय कृषि समाचार',
    currentCrop: 'वर्तमान फसल',
    nitrogen: 'नाइट्रोजन',
    phosphorus: 'फास्फोरस',
    potassium: 'पोटेशियम',
    feelsLike: 'अनुभव तापमान',
    uvIndex: 'यूवी सूचकांक',
    visibility: 'दृश्यता',
    pressure: 'दबाव',
    moderate: 'मध्यम',
    editSoilData: 'मिट्टी डेटा संपादित करें',
    save: 'सहेजें',
    cancel: 'रद्द करें',
    analyzing: 'खेत की स्थिति का विश्लेषण...',
    enterSoilData: 'अपने मिट्टी परीक्षण के परिणाम दर्ज करें',
    phLevel: 'पीएच स्तर',
    moisturePercentage: 'नमी %',
    nitrogenLevel: 'नाइट्रोजन स्तर',
    phosphorusLevel: 'फास्फोरस स्तर',
    potassiumLevel: 'पोटेशियम स्तर',
    soilType: 'मिट्टी का प्रकार',
    loamy: 'दोमट',
    clay: 'मिट्टी',
    sandy: 'बलुई',
    alluvial: 'जलोढ़',
    black: 'काली',
    low: 'कम',
    medium: 'मध्यम',
    high: 'उच्च',
    selectCrop: 'फसल चुनें',
    daysSincePlanting: 'रोपण के दिन',
    update: 'अपडेट',
    farmingTips: 'खेती के टिप्स',
    watchVideos: 'वीडियो देखें',
    readArticles: 'लेख पढ़ें',
    recommended: 'अनुशंसित',
    fetchingLocation: 'स्थान प्राप्त कर रहे हैं...',
    noSoilData: 'कोई मिट्टी डेटा उपलब्ध नहीं। कृपया विश्लेषण के लिए मिट्टी डेटा जोड़ें।',
    cultivation: 'खेती',
    rainwater: 'वर्षा जल प्रबंधन',
    heatManagement: 'हीट स्ट्रेस प्रबंधन',
    soilManagement: 'मिट्टी प्रबंधन',
    organicFarming: 'जैविक खेती',
    uploadReport: 'मिट्टी परीक्षण रिपोर्ट अपलोड करें',
    takePhoto: 'फोटो लें',
    chooseFromGallery: 'गैलरी से चुनें',
    manualEntry: 'मैन्युअल एंट्री',
    analyzingReport: 'आपकी मिट्टी परीक्षण रिपोर्ट का विश्लेषण किया जा रहा है...',
    reportUploaded: 'रिपोर्ट सफलतापूर्वक अपलोड हो गई!',
    uploadFailed: 'रिपोर्ट अपलोड करने में विफल',
    extractFromReport: 'रिपोर्ट से डेटा निकालें',
    enterManually: 'डेटा मैन्युअल दर्ज करें',
    soilTestResults: 'मिट्टी परीक्षण परिणाम',
    uploadImage: 'छवि/PDF अपलोड करें',
    or: 'या',
    addSoilData: 'मिट्टी डेटा जोड़ें',
    viewSoilReport: 'मिट्टी रिपोर्ट देखें',
    language: 'भाषा',
    english: 'अंग्रेज़ी',
    hindi: 'हिन्दी',
    odia: 'ओडिया',
    telugu: 'तेलुगु',
  },
  or: {
    location: 'ଅବସ୍ଥାନ',
    activeGrowth: 'ସକ୍ରିୟ ବୃଦ୍ଧି',
    humidity: 'ଆର୍ଦ୍ରତା',
    rain: 'ବର୍ଷା',
    wind: 'ପବନ',
    soilMoist: 'ମୃତ୍ତିକା ଆର୍ଦ୍ରତା',
    todaysOverview: 'ଆଜିର ସମୀକ୍ଷା',
    soilHealthAnalysis: 'ମୃତ୍ତିକା ସ୍ୱାସ୍ଥ୍ୟ ବିଶ୍ଳେଷଣ',
    moistureLevel: 'ଆର୍ଦ୍ରତା ସ୍ତର',
    aiFarmingAdvisor: 'AI କୃଷି ପରାମର୍ଶଦାତା',
    regionalAgriculturalNews: 'ଅଞ୍ଚଳୀୟ କୃଷି ସମ୍ବାଦ',
    currentCrop: 'ବର୍ତ୍ତମାନର ଫସଲ',
    nitrogen: 'ନାଇଟ୍ରୋଜେନ୍',
    phosphorus: 'ଫସଫରସ୍',
    potassium: 'ପୋଟାସିଅମ୍',
    feelsLike: 'ଅନୁଭବ ତାପମାତ୍ରା',
    uvIndex: 'UV ସୂଚକ',
    visibility: 'ଦୃଶ୍ୟମାନତା',
    pressure: 'ଚାପ',
    moderate: 'ମଧ୍ୟମ',
    editSoilData: 'ମୃତ୍ତିକା ତଥ୍ୟ ସଂପାଦନ କରନ୍ତୁ',
    save: 'ସଂରକ୍ଷଣ କରନ୍ତୁ',
    cancel: 'ବାତିଲ୍ କରନ୍ତୁ',
    analyzing: 'ଚାଷ ଅବସ୍ଥାର ବିଶ୍ଳେଷଣ ଚାଲିଛି...',
    enterSoilData: 'ଆପଣଙ୍କର ମୃତ୍ତିକା ପରୀକ୍ଷା ଫଳାଫଳ ପ୍ରବେଶ କରନ୍ତୁ',
    phLevel: 'pH ସ୍ତର',
    moisturePercentage: 'ଆର୍ଦ୍ରତା %',
    nitrogenLevel: 'ନାଇଟ୍ରୋଜେନ୍ ସ୍ତର',
    phosphorusLevel: 'ଫସଫରସ୍ ସ୍ତର',
    potassiumLevel: 'ପୋଟାସିଅମ୍ ସ୍ତର',
    soilType: 'ମୃତ୍ତିକା ପ୍ରକାର',
    loamy: 'ଦୋଆଁଶ',
    clay: 'ମାଟି',
    sandy: 'ବାଲୁକା',
    alluvial: 'ପାଟ',
    black: 'କଳା',
    low: 'ନିମ୍ନ',
    medium: 'ମଧ୍ୟମ',
    high: 'ଉଚ୍ଚ',
    selectCrop: 'ଫସଲ ବାଛନ୍ତୁ',
    daysSincePlanting: 'ରୋପଣ ହେବାର ଦିନ',
    update: 'ଅପଡେଟ୍',
    farmingTips: 'ଚାଷ ଟିପ୍ସ',
    watchVideos: 'ଭିଡିଓ ଦେଖନ୍ତୁ',
    readArticles: 'ଲେଖା ପଢନ୍ତୁ',
    recommended: 'ସୁପାରିଶକୃତ',
    fetchingLocation: 'ଅବସ୍ଥାନ ଆଣିଲେ...',
    noSoilData: 'କୌଣସି ମୃତ୍ତିକା ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ। ଦୟାକରି ବିଶ୍ଳେଷଣ ପାଇଁ ମୃତ୍ତିକା ତଥ୍ୟ ଯୋଡନ୍ତୁ।',
    cultivation: 'ଚାଷ',
    rainwater: 'ବର୍ଷା ଜଳ ପରିଚାଳନା',
    heatManagement: 'ତାପ ଚାପ ପରିଚାଳନା',
    soilManagement: 'ମୃତ୍ତିକା ପରିଚାଳନା',
    organicFarming: 'ଜୈବିକ ଚାଷ',
    uploadReport: 'ମୃତ୍ତିକା ପରୀକ୍ଷା ରିପୋର୍ଟ ଅପଲୋଡ୍ କରନ୍ତୁ',
    takePhoto: 'ଫଟୋ ଉଠାନ୍ତୁ',
    chooseFromGallery: 'ଗ୍ୟାଲେରୀରୁ ବାଛନ୍ତୁ',
    manualEntry: 'ମ୍ୟାନୁଆଲ୍ ଏଣ୍ଟ୍ରି',
    analyzingReport: 'ଆପଣଙ୍କର ମୃତ୍ତିକା ପରୀକ୍ଷା ରିପୋର୍ଟର ବିଶ୍ଳେଷଣ ଚାଲିଛି...',
    reportUploaded: 'ରିପୋର୍ଟ ସଫଳତାର ସହିତ ଅପଲୋଡ୍ ହୋଇଛି!',
    uploadFailed: 'ରିପୋର୍ଟ ଅପଲୋଡ୍ ବିଫଳ ହେଲା',
    extractFromReport: 'ରିପୋର୍ଟରୁ ତଥ୍ୟ ବାହାର କରନ୍ତୁ',
    enterManually: 'ତଥ୍ୟ ମ୍ୟାନୁଆଲ୍ ପ୍ରବେଶ କରନ୍ତୁ',
    soilTestResults: 'ମୃତ୍ତିକା ପରୀକ୍ଷା ଫଳାଫଳ',
    uploadImage: 'ଛବି/PDF ଅପଲୋଡ୍ କରନ୍ତୁ',
    or: 'କିମ୍ବା',
    addSoilData: 'ମୃତ୍ତିକା ତଥ୍ୟ ଯୋଡନ୍ତୁ',
    viewSoilReport: 'ମୃତ୍ତିକା ରିପୋର୍ଟ ଦେଖନ୍ତୁ',
    language: 'ଭାଷା',
    english: 'ଇଂରାଜୀ',
    hindi: 'ହିନ୍ଦୀ',
    odia: 'ଓଡ଼ିଆ',
    telugu: 'ତେଲୁଗୁ',
  },
  te: {
    location: 'స్థానం',
    activeGrowth: 'యాక్టివ్ గ్రోత్',
    humidity: 'ఆర్ద్రత',
    rain: 'వర్షం',
    wind: 'గాలి',
    soilMoist: 'నేల ఆర్ద్రత',
    todaysOverview: 'నేటి అవలోకనం',
    soilHealthAnalysis: 'నేల ఆరోగ్య విశ్లేషణ',
    moistureLevel: 'ఆర్ద్రత స్థాయి',
    aiFarmingAdvisor: 'AI ఫార్మింగ్ అడ్వైజర్',
    regionalAgriculturalNews: 'ప్రాంతీయ వ్యవసాయ వార్తలు',
    currentCrop: 'ప్రస్తుత పంట',
    nitrogen: 'నత్రజని',
    phosphorus: 'భాస్వరం',
    potassium: 'పొటాషియం',
    feelsLike: 'అనుభూతి ఉష్ణోగ్రత',
    uvIndex: 'UV ఇండెక్స్',
    visibility: 'దృశ్యమానత',
    pressure: 'పీడనం',
    moderate: 'మోడరేట్',
    editSoilData: 'నేల డేటాను సవరించండి',
    save: 'సేవ్ చేయండి',
    cancel: 'రద్దు చేయండి',
    analyzing: 'వ్యవసాయ పరిస్థితులను విశ్లేషిస్తోంది...',
    enterSoilData: 'మీ నేల పరీక్ష ఫలితాలను నమోదు చేయండి',
    phLevel: 'pH స్థాయి',
    moisturePercentage: 'ఆర్ద్రత %',
    nitrogenLevel: 'నత్రజని స్థాయి',
    phosphorusLevel: 'భాస్వరం స్థాయి',
    potassiumLevel: 'పొటాషియం స్థాయి',
    soilType: 'నేల రకం',
    loamy: 'దోష భూమి',
    clay: 'మట్టి',
    sandy: 'ఇసుక',
    alluvial: 'అలూవియల్',
    black: 'నల్ల',
    low: 'తక్కువ',
    medium: 'మధ్యస్థ',
    high: 'ఎక్కువ',
    selectCrop: 'పంటను ఎంచుకోండి',
    daysSincePlanting: 'నాటిన దినాలు',
    update: 'నవీకరించు',
    farmingTips: 'వ్యవసాయ చిట్కాలు',
    watchVideos: 'వీడియోలు చూడండి',
    readArticles: 'ఆర్టికల్స్ చదవండి',
    recommended: 'సిఫారసు చేయబడినది',
    fetchingLocation: 'స్థానం పొందుతోంది...',
    noSoilData: 'నేల డేటా లేదు. విశ్లేషణ కోసం దయచేసి నేల డేటాను జోడించండి.',
    cultivation: 'సాగు',
    rainwater: 'వర్షపు నీటి నిర్వహణ',
    heatManagement: 'హీట్ స్ట్రెస్ మేనేజ్మెంట్',
    soilManagement: 'నేల నిర్వహణ',
    organicFarming: 'సేంద్రీయ వ్యవసాయం',
    uploadReport: 'నేల పరీక్ష నివేదికను అప్లోడ్ చేయండి',
    takePhoto: 'ఫోటో తీయండి',
    chooseFromGallery: 'గ్యాలరీ నుండి ఎంచుకోండి',
    manualEntry: 'మాన్యువల్ ఎంట్రీ',
    analyzingReport: 'మీ నేల పరీక్ష నివేదిక విశ్లేషించబడుతోంది...',
    reportUploaded: 'నివేదిక విజయవంతంగా అప్లోడ్ చేయబడింది!',
    uploadFailed: 'నివేదిక అప్లోడ్ విఫలమైంది',
    extractFromReport: 'నివేదిక నుండి డేటాను సేకరించండి',
    enterManually: 'డేటాను మాన్యువల్గా నమోదు చేయండి',
    soilTestResults: 'నేల పరీక్ష ఫలితాలు',
    uploadImage: 'చిత్రం/PDF అప్లోడ్ చేయండి',
    or: 'లేదా',
    addSoilData: 'నేల డేటా జోడించండి',
    viewSoilReport: 'నేల నివేదికను వీక్షించండి',
    language: 'భాష',
    english: 'ఆంగ్లం',
    hindi: 'హిందీ',
    odia: 'ఒడియా',
    telugu: 'తెలుగు',
  },
};

const WeatherAIAnalyzer = ({ navigation }) => {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [location, setLocation] = useState('Fetching location...');
  const [coords, setCoords] = useState(null);
  const [agriNews, setAgriNews] = useState([]);
  const [weatherAnimation, setWeatherAnimation] = useState(null);
  const [showLocationSearch, setShowLocationSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [userSoilData, setUserSoilData] = useState(null);
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [showCropModal, setShowCropModal] = useState(false);
  const [cropSearchQuery, setCropSearchQuery] = useState('');
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [userId, setUserId] = useState(null);
  const [userCrop, setUserCrop] = useState(null);
  const [plantingDate, setPlantingDate] = useState(null);
  const [plantingDays, setPlantingDays] = useState(0);
  const [cropOptions, setCropOptions] = useState([]);
  const [filteredCrops, setFilteredCrops] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [plantingDateInput, setPlantingDateInput] = useState('');

  const isFocused = useIsFocused();

  // API Keys
  const TOMORROW_IO_API_KEY = 'wplxzy1QTITlauwDmEjNnAXw0KoBXz3u';
  const GNEWS_API_KEY = '90ed93d0b5babbb0e9a11774a93d80c8';
  const LOCATION_IQ_API_KEY = 'pk.dc8c59e2e4963bd2523154f9f8a56907';

  // Comprehensive crop database
  const cropDatabase = [
    { id: 'wheat', name: 'Wheat', emoji: '🌾', scientificName: 'Triticum aestivum', season: 'Rabi' },
    { id: 'rice', name: 'Rice', emoji: '🍚', scientificName: 'Oryza sativa', season: 'Kharif' },
    { id: 'corn', name: 'Corn/Maize', emoji: '🌽', scientificName: 'Zea mays', season: 'Kharif' },
    { id: 'cotton', name: 'Cotton', emoji: '👕', scientificName: 'Gossypium', season: 'Kharif' },
    { id: 'sugarcane', name: 'Sugarcane', emoji: '🎋', scientificName: 'Saccharum officinarum', season: 'Perennial' },
    { id: 'pulses', name: 'Pulses', emoji: '🥜', scientificName: 'Fabaceae', season: 'Rabi/Kharif' },
    { id: 'soybean', name: 'Soybean', emoji: '🫘', scientificName: 'Glycine max', season: 'Kharif' },
    { id: 'potato', name: 'Potato', emoji: '🥔', scientificName: 'Solanum tuberosum', season: 'Rabi' },
    { id: 'tomato', name: 'Tomato', emoji: '🍅', scientificName: 'Solanum lycopersicum', season: 'Perennial' },
    { id: 'onion', name: 'Onion', emoji: '🧅', scientificName: 'Allium cepa', season: 'Rabi' },
    { id: 'chili', name: 'Chili', emoji: '🌶️', scientificName: 'Capsicum annuum', season: 'Kharif' },
    { id: 'brinjal', name: 'Brinjal/Eggplant', emoji: '🍆', scientificName: 'Solanum melongena', season: 'Perennial' },
    { id: 'cabbage', name: 'Cabbage', emoji: '🥬', scientificName: 'Brassica oleracea', season: 'Rabi' },
    { id: 'cauliflower', name: 'Cauliflower', emoji: '🥦', scientificName: 'Brassica oleracea', season: 'Rabi' },
    { id: 'mango', name: 'Mango', emoji: '🥭', scientificName: 'Mangifera indica', season: 'Perennial' },
    { id: 'banana', name: 'Banana', emoji: '🍌', scientificName: 'Musa', season: 'Perennial' },
    { id: 'grape', name: 'Grape', emoji: '🍇', scientificName: 'Vitis vinifera', season: 'Perennial' },
    { id: 'orange', name: 'Orange', emoji: '🍊', scientificName: 'Citrus sinensis', season: 'Perennial' },
    { id: 'tea', name: 'Tea', emoji: '🍵', scientificName: 'Camellia sinensis', season: 'Perennial' },
    { id: 'coffee', name: 'Coffee', emoji: '☕', scientificName: 'Coffea', season: 'Perennial' },
    { id: 'groundnut', name: 'Groundnut', emoji: '🥜', scientificName: 'Arachis hypogaea', season: 'Kharif' },
    { id: 'mustard', name: 'Mustard', emoji: '🌼', scientificName: 'Brassica juncea', season: 'Rabi' },
    { id: 'sunflower', name: 'Sunflower', emoji: '🌻', scientificName: 'Helianthus annuus', season: 'Kharif' },
    { id: 'jute', name: 'Jute', emoji: '🪢', scientificName: 'Corchorus', season: 'Kharif' },
    { id: 'rubber', name: 'Rubber', emoji: '🌳', scientificName: 'Hevea brasiliensis', season: 'Perennial' },
  ];

  // Translation function
  const t = useCallback((key) => {
    return translations[currentLanguage]?.[key] || translations.en[key] || key;
  }, [currentLanguage]);

  // Save location to Supabase
  const saveLocationToSupabase = async (lat, lng, locationName) => {
    if (!userId) {
      console.log('No user ID, skipping Supabase location save');
      return;
    }
    
    try {
      const { error } = await supabase
        .from('user_locations')
        .upsert({
          user_id: userId,
          latitude: lat,
          longitude: lng,
          location_name: locationName,
          updated_at: new Date().toISOString(),
        });

      if (error) {
        console.error('Error saving location to Supabase:', error);
      } else {
        console.log('Location saved to Supabase successfully');
      }
    } catch (error) {
      console.error('Exception saving location to Supabase:', error);
    }
  };

  // Load user location from Supabase
  const loadLocationFromSupabase = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('user_locations')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (data && !error) {
        console.log('Loaded location from Supabase:', data);
        return {
          lat: data.latitude,
          lng: data.longitude,
          name: data.location_name
        };
      }
      return null;
    } catch (error) {
      console.error('Error loading location from Supabase:', error);
      return null;
    }
  };

  useEffect(() => {
    if (isFocused) {
      initializeUser();
      loadLanguagePreference();
      loadSoilData();
    }
  }, [isFocused]);

  const initializeUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        
        // Try to load location from Supabase first
        const savedLocation = await loadLocationFromSupabase(user.id);
        if (savedLocation) {
          setLocation(savedLocation.name);
          setCoords({ lat: savedLocation.lat, lng: savedLocation.lng });
          await fetchWeatherData(savedLocation.lat, savedLocation.lng);
          await fetchAgriculturalNews(savedLocation.lat, savedLocation.lng);
        } else {
          // If no location in Supabase, try AsyncStorage
          const storedCoords = await loadStoredLocation();
          if (storedCoords) {
            await fetchWeatherData(storedCoords.lat, storedCoords.lng);
            await fetchAgriculturalNews(storedCoords.lat, storedCoords.lng);
          } else {
            await getCurrentLocation();
          }
        }
        
        await loadUserCropData(user.id);
      }
    } catch (error) {
      console.error('Error getting user:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserCropData = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('user_crops')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (data && !error) {
        setUserCrop(data);
        setSelectedCrop(cropDatabase.find(c => c.id === data.crop_id));
        
        // Calculate days since planting
        const plantDate = new Date(data.planting_date);
        const today = new Date();
        const daysDiff = Math.floor((today - plantDate) / (1000 * 60 * 60 * 24));
        setPlantingDays(daysDiff);
        setPlantingDate(data.planting_date);
      } else {
        // No crop data, show crop selection modal
        setShowCropModal(true);
      }
    } catch (error) {
      console.error('Error loading crop data:', error);
      setShowCropModal(true);
    }
  };

  const saveUserCrop = async () => {
    if (!selectedCrop || !plantingDateInput) {
      Alert.alert('Error', 'Please select a crop and enter planting date');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('user_crops')
        .upsert({
          user_id: userId,
          crop_id: selectedCrop.id,
          crop_name: selectedCrop.name,
          planting_date: plantingDateInput,
          days_since_planting: 0,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id'
        });

      if (error) throw error;

      Alert.alert('Success', 'Crop information saved!');
      setUserCrop({ 
        crop_id: selectedCrop.id, 
        crop_name: selectedCrop.name, 
        planting_date: plantingDateInput 
      });
      
      // Calculate days
      const plantDate = new Date(plantingDateInput);
      const today = new Date();
      const daysDiff = Math.floor((today - plantDate) / (1000 * 60 * 60 * 24));
      setPlantingDays(daysDiff);
      
      setShowCropModal(false);
      setCropSearchQuery('');
      setSelectedCrop(null);
      setPlantingDateInput('');
    } catch (error) {
      console.error('Error saving crop:', error);
      Alert.alert('Error', 'Failed to save crop information');
    } finally {
      setLoading(false);
    }
  };

  const updatePlantingDays = async () => {
    if (userId && userCrop) {
      const plantDate = new Date(userCrop.planting_date);
      const today = new Date();
      const daysDiff = Math.floor((today - plantDate) / (1000 * 60 * 60 * 24));
      setPlantingDays(daysDiff);
      
      // Update database with new days count
      await supabase
        .from('user_crops')
        .update({ days_since_planting: daysDiff, updated_at: new Date().toISOString() })
        .eq('user_id', userId);
    }
  };

  // Update days every day
  useEffect(() => {
    updatePlantingDays();
    const interval = setInterval(updatePlantingDays, 24 * 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, [userId, userCrop]);

  // Filter crops based on search
  useEffect(() => {
    if (cropSearchQuery) {
      const filtered = cropDatabase.filter(crop =>
        crop.name.toLowerCase().includes(cropSearchQuery.toLowerCase()) ||
        crop.scientificName.toLowerCase().includes(cropSearchQuery.toLowerCase())
      );
      setFilteredCrops(filtered);
    } else {
      setFilteredCrops(cropDatabase);
    }
  }, [cropSearchQuery]);

  // Load language preference and initialize app
  useEffect(() => {
    if (isFocused) {
      loadLanguagePreference();
      loadSoilData();
    }
  }, [isFocused]);

  const loadLanguagePreference = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem('userLanguage') || 'en';
      setCurrentLanguage(savedLanguage);
    } catch (error) {
      console.error('Error loading language:', error);
    }
  };

  // Load stored location from AsyncStorage
  const loadStoredLocation = async () => {
    try {
      const storedLocation = await AsyncStorage.getItem('userSelectedLocation');
      const storedCoords = await AsyncStorage.getItem('userSelectedCoords');
      
      if (storedLocation && storedCoords) {
        setLocation(storedLocation);
        return JSON.parse(storedCoords);
      }
      return null;
    } catch (error) {
      console.error('Error loading location:', error);
      return null;
    }
  };

  // Get current location
  const getCurrentLocation = async () => {
    setError('');
    setLocation(t('fetchingLocation'));
    
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission denied');
      }

      let locationResult = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const lat = locationResult.coords.latitude;
      const lng = locationResult.coords.longitude;
      
      const locationName = await reverseGeocode(lat, lng);
      
      setLocation(locationName);
      setCoords({ lat, lng });
      
      // Save to both AsyncStorage and Supabase
      await saveLocationToStorage(locationName, { lat, lng });
      await saveLocationToSupabase(lat, lng, locationName);
      
      await fetchWeatherData(lat, lng);
      await fetchAgriculturalNews(lat, lng);

    } catch (err) {
      console.error('Location error:', err);
      setLocation('Location unavailable');
      // Use default coordinates
      const defaultLat = 28.6139;
      const defaultLng = 77.2090;
      setCoords({ lat: defaultLat, lng: defaultLng });
      await fetchWeatherData(defaultLat, defaultLng);
      await fetchAgriculturalNews(defaultLat, defaultLng);
    }
  };

  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://us1.locationiq.com/v1/reverse.php?key=${LOCATION_IQ_API_KEY}&lat=${lat}&lon=${lng}&format=json`
      );
      
      if (response.ok) {
        const data = await response.json();
        const city = data.address.city || data.address.town || data.address.village || 'Unknown';
        const state = data.address.state || data.address.region || '';
        return `${city}${state ? ', ' + state : ''}`;
      }
    } catch (error) {
      console.log('Reverse geocoding failed:', error);
    }
    return 'Unknown Location';
  };

  const saveLocationToStorage = async (locationName, coordinates) => {
    try {
      await AsyncStorage.setItem('userSelectedLocation', locationName);
      await AsyncStorage.setItem('userSelectedCoords', JSON.stringify(coordinates));
    } catch (error) {
      console.error('Error saving location to storage:', error);
    }
  };

  const searchLocations = async (query) => {
    if (query.length < 2) {
      setLocationSuggestions([]);
      return;
    }

    setSearchLoading(true);
    try {
      const response = await fetch(
        `https://us1.locationiq.com/v1/search.php?key=${LOCATION_IQ_API_KEY}&q=${encodeURIComponent(query)}&format=json&limit=5`
      );
      
      if (response.ok) {
        const data = await response.json();
        setLocationSuggestions(data);
      }
    } catch (error) {
      console.error('Location search error:', error);
    } finally {
      setSearchLoading(false);
    }
  };

  const selectLocation = async (suggestion) => {
    setLoading(true);
    setShowLocationSearch(false);
    setSearchQuery('');
    setLocationSuggestions([]);
    
    try {
      const lat = parseFloat(suggestion.lat);
      const lng = parseFloat(suggestion.lon);
      const locationName = `${suggestion.display_name.split(',')[0]}, ${suggestion.display_name.split(',')[1]}`;
      
      setLocation(locationName);
      setCoords({ lat, lng });
      
      // Save to both AsyncStorage and Supabase
      await saveLocationToStorage(locationName, { lat, lng });
      await saveLocationToSupabase(lat, lng, locationName);
      
      await fetchWeatherData(lat, lng);
      await fetchAgriculturalNews(lat, lng);
      
    } catch (error) {
      console.error('Location selection error:', error);
      Alert.alert('Error', 'Failed to fetch data for selected location');
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherData = async (lat, lng) => {
    setError('');
    try {
      const url = `https://api.tomorrow.io/v4/weather/realtime?location=${lat},${lng}&apikey=${TOMORROW_IO_API_KEY}&units=metric`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Weather API error: ${response.status}`);

      const data = await response.json();
      
      if (data && data.data) {
        setWeatherData(data);
        updateWeatherAnimation(data.data.values.weatherCode);
      }
    } catch (err) {
      console.error('Weather API error:', err.message);
      setError('Weather data temporarily unavailable');
      const mockData = generateMockWeatherData();
      setWeatherData(mockData);
      updateWeatherAnimation(1000);
    }
  };

  const updateWeatherAnimation = (weatherCode) => {
    const weatherAnimations = {
      sunny: require('../assets/lottie-sunny.json'),
      cloudy: require('../assets/lottie-cloudy.json'),
      rainy: require('../assets/lottie-rainy.json'),
      storm: require('../assets/lottie-storm.json'),
      partlyCloudy: require('../assets/lottie-partly-cloudy.json'),
    };
    
    let animation;
    if (weatherCode === 1000 || weatherCode === 1100) {
      animation = weatherAnimations.sunny;
    } else if (weatherCode >= 1101 && weatherCode <= 1001) {
      animation = weatherAnimations.cloudy;
    } else if (weatherCode >= 4000 && weatherCode <= 4201) {
      animation = weatherAnimations.rainy;
    } else if (weatherCode >= 8000) {
      animation = weatherAnimations.storm;
    } else {
      animation = weatherAnimations.partlyCloudy;
    }
    setWeatherAnimation(animation);
  };

  const generateMockWeatherData = () => ({
    data: {
      values: {
        temperature: 30,
        humidity: 65,
        windSpeed: 10,
        precipitationProbability: 20,
        weatherCode: 1101,
        temperatureApparent: 32,
        cloudCover: 40,
        pressure: 1013,
        visibility: 10,
        uvIndex: 5
      }
    }
  });

  const fetchAgriculturalNews = async (lat, lng) => {
    try {
      const region = await getRegionName(lat, lng);
      
      const queries = [
        `agriculture farming ${region}`,
        `crops cultivation ${region}`,
        `farming techniques ${region}`,
        `agricultural news India`
      ];
      
      for (const query of queries) {
        const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&lang=en&country=in&max=6&apikey=${GNEWS_API_KEY}`;
        
        const response = await fetch(url);
        
        if (response.ok) {
          const data = await response.json();
          if (data.articles && data.articles.length > 0) {
            const validArticles = data.articles.filter(article => 
              article.title && article.url && article.source?.name
            ).map(article => ({
              ...article,
              image: article.image || `https://source.unsplash.com/400x200/?agriculture,farm,${Math.random()}`,
              publishedAt: article.publishedAt || new Date().toISOString()
            }));
            
            if (validArticles.length > 0) {
              setAgriNews(validArticles.slice(0, 4));
              return;
            }
          }
        }
      }
      
      setAgriNews(getFallbackAgriculturalNews(region));
      
    } catch (err) {
      console.error('GNews fetch error:', err.message);
      setAgriNews(getFallbackAgriculturalNews());
    }
  };
const testNotification = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    Alert.alert('Error', 'Please login first');
    return;
  }

  const { error } = await supabase
    .from('notifications')
    .insert({
      user_id: user.id,
      title: '🧪 Test Notification',
      message: 'This is a test notification to verify the system is working correctly!',
      type: 'general',
      priority: 'medium',
      is_read: false,
      created_at: new Date().toISOString(),
    });

  if (error) {
    Alert.alert('Error', error.message);
  } else {
    Alert.alert('Success', 'Test notification created! Check your profile.');
  }
};
  const getRegionName = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://us1.locationiq.com/v1/reverse.php?key=${LOCATION_IQ_API_KEY}&lat=${lat}&lon=${lng}&format=json`
      );
      
      if (response.ok) {
        const data = await response.json();
        return data.address.state || data.address.region || 'India';
      }
    } catch (error) {
      console.log('Failed to get region name');
    }
    return 'India';
  };

  const getFallbackAgriculturalNews = (region = '') => [
    {
      title: `${region ? region + ' ' : ''}Agricultural Advisory`,
      description: "Latest farming recommendations and crop management practices for your region.",
      source: { name: "Agricultural Department" },
      publishedAt: new Date().toISOString(),
      url: "https://agriculture.gov.in",
      image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400"
    },
    {
      title: "Smart Farming Techniques",
      description: "Modern agricultural practices for better yield and sustainable farming.",
      source: { name: "Farmers Portal" },
      publishedAt: new Date().toISOString(),
      url: "https://farmers.gov.in",
      image: "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400"
    },
  ];

  const onRefresh = async () => {
    setRefreshing(true);
    setError('');
    try {
      if (coords) {
        await Promise.all([
          fetchWeatherData(coords.lat, coords.lng),
          fetchAgriculturalNews(coords.lat, coords.lng)
        ]);
      } else {
        await getCurrentLocation();
      }
      await updatePlantingDays();
    } catch (error) {
      console.error('Refresh error:', error);
    }
    setRefreshing(false);
  };

  const getWeatherDescription = (code) => {
    const weatherCodes = {
      1000: 'Clear, Sunny', 1100: 'Mostly Clear', 1101: 'Partly Cloudy', 
      1102: 'Mostly Cloudy', 1001: 'Cloudy', 2000: 'Fog', 2100: 'Light Fog',
      4000: 'Drizzle', 4001: 'Rain', 4200: 'Light Rain', 4201: 'Heavy Rain',
      5000: 'Snow', 5001: 'Flurries', 5100: 'Light Snow', 5101: 'Heavy Snow',
      6000: 'Freezing Drizzle', 6001: 'Freezing Rain', 6200: 'Light Freezing Rain',
      6201: 'Heavy Freezing Rain', 7000: 'Ice Pellets', 7101: 'Heavy Ice Pellets',
      7102: 'Light Ice Pellets', 8000: 'Thunderstorm'
    };
    
    return weatherCodes[code] || 'Partly Cloudy';
  };

  const loadSoilData = async () => {
    try {
      const savedSoilData = await AsyncStorage.getItem('userSoilData');
      if (savedSoilData) {
        setUserSoilData(JSON.parse(savedSoilData));
      }
    } catch (error) {
      console.error('Error loading soil data:', error);
    }
  };

  const weatherValues = weatherData?.data?.values;
  const displaySoilData = userSoilData;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
    {/* Location Search Modal */}
      <Modal
        visible={showLocationSearch}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalContainer}>
          <View style={styles.searchContainer}>
            <View style={styles.searchHeader}>
              <Text style={styles.searchTitle}>Search Location</Text>
              <TouchableOpacity onPress={() => setShowLocationSearch(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.searchInputContainer}>
              <Ionicons name="search" size={20} color="#666" />
              <TextInput
                style={styles.searchInput}
                placeholder="Enter city, district, or region..."
                value={searchQuery}
                onChangeText={(text) => {
                  setSearchQuery(text);
                  searchLocations(text);
                }}
                autoFocus
              />
              {searchLoading && <ActivityIndicator size="small" color="#2E7D32" />}
            </View>

            {/* 👇 NEW "Use Current Location" Button Added Here 👇 */}
            <TouchableOpacity 
              style={styles.currentLocationButton}
              onPress={() => {
                setShowLocationSearch(false); // Close the modal
                getCurrentLocation(); // Call your existing GPS function
              }}
            >
              <Ionicons name="locate" size={20} color="#2E7D32" />
              <Text style={styles.currentLocationText}>Use my current location</Text>
            </TouchableOpacity>
            {/* 👆 New Button Ends Here 👆 */}

            <FlatList
              data={locationSuggestions}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.suggestionItem}
                  onPress={() => selectLocation(item)}
                >
                  <Ionicons name="location-sharp" size={16} color="#2E7D32" />
                  <Text style={styles.suggestionText}>{item.display_name}</Text>
                </TouchableOpacity>
              )}
              style={styles.suggestionsList}
            />
          </View>
        </View>
      </Modal>
      {/* Crop Selection Modal with Search */}
      <Modal
        visible={showCropModal}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalContainer}>
          <View style={styles.cropModalContainer}>
            <View style={styles.cropModalHeader}>
              <Text style={styles.cropModalTitle}>Select Your Crop</Text>
              <TouchableOpacity onPress={() => setShowCropModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchBarContainer}>
              <Ionicons name="search" size={20} color="#666" />
              <TextInput
                style={styles.searchBarInput}
                placeholder="Search crops..."
                value={cropSearchQuery}
                onChangeText={setCropSearchQuery}
              />
              {cropSearchQuery ? (
                <TouchableOpacity onPress={() => setCropSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color="#666" />
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Crops List */}
            <ScrollView style={styles.cropsList}>
              {filteredCrops.map((crop) => (
                <TouchableOpacity
                  key={crop.id}
                  style={[
                    styles.cropListItem,
                    selectedCrop?.id === crop.id && styles.cropListItemActive
                  ]}
                  onPress={() => setSelectedCrop(crop)}
                >
                  <Text style={styles.cropListEmoji}>{crop.emoji}</Text>
                  <View style={styles.cropListInfo}>
                    <Text style={[
                      styles.cropListName,
                      selectedCrop?.id === crop.id && styles.cropListNameActive
                    ]}>
                      {crop.name}
                    </Text>
                    <Text style={styles.cropListScientific}>{crop.scientificName}</Text>
                  </View>
                  {selectedCrop?.id === crop.id && (
                    <Ionicons name="checkmark-circle" size={24} color="#2E7D32" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>

            {selectedCrop && (
              <>
                <Text style={styles.modalSubtitle}>Planting Date</Text>
                <TextInput
                  style={styles.dateInput}
                  placeholder="YYYY-MM-DD"
                  value={plantingDateInput}
                  onChangeText={setPlantingDateInput}
                />
                <Text style={styles.dateHint}>Format: 2024-01-15</Text>

                <TouchableOpacity 
                  style={styles.saveCropButton}
                  onPress={saveUserCrop}
                  disabled={loading}
                >
                  <LinearGradient
                    colors={['#99d29c', '#1B5E20']}
                    style={styles.gradientButton}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.saveCropButtonText}>Save Crop Information</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Language Selection Modal */}
      <Modal
        visible={showLanguageModal}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalContainer}>
          <View style={styles.languageModalContainer}>
            <View style={styles.languageModalHeader}>
              <Text style={styles.languageModalTitle}>Select Language</Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            {[
              { id: 'en', name: 'English', nativeName: 'English' },
              { id: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
              { id: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
              { id: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
            ].map((language) => (
              <TouchableOpacity
                key={language.id}
                style={[
                  styles.languageOption,
                  currentLanguage === language.id && styles.languageOptionActive
                ]}
                onPress={async () => {
                  await AsyncStorage.setItem('userLanguage', language.id);
                  setCurrentLanguage(language.id);
                  setShowLanguageModal(false);
                }}
              >
                <Text style={[
                  styles.languageName,
                  currentLanguage === language.id && styles.languageNameActive
                ]}>
                  {language.name}
                </Text>
                <Text style={[
                  styles.languageNativeName,
                  currentLanguage === language.id && styles.languageNativeNameActive
                ]}>
                  {language.nativeName}
                </Text>
                {currentLanguage === language.id && (
                  <Ionicons name="checkmark" size={20} color="#2E7D32" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Main Content */}
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#2E7D32']}
            tintColor="#2E7D32"
          />
        }
      >
        {/* Header Section with Weather */}
        <View style={styles.headerContainer}>
          {weatherAnimation && (
            <LottieView
              source={weatherAnimation}
              autoPlay
              loop
              style={styles.weatherAnimation}
            />
          )}
          <LinearGradient
            colors={['rgba(46, 125, 50, 0.92)', 'rgba(27, 94, 32, 0.95)']}
            style={styles.header}
          >
            {/* Language Selector */}
            <TouchableOpacity 
              style={styles.languageSelector}
              onPress={() => setShowLanguageModal(true)}
            >
              <Ionicons name="language" size={20} color="#FFFFFF" />
              <Text style={styles.languageText}>{currentLanguage.toUpperCase()}</Text>
            </TouchableOpacity>
<TouchableOpacity 
  style={styles.testButton}
  onPress={testNotification}
>
  <Text style={styles.testButtonText}>Test Notification</Text>
</TouchableOpacity>
            <View style={styles.weatherMain}>
              <Text style={styles.temperature}>
                {weatherValues ? Math.round(weatherValues.temperature) : '--'}°C
              </Text>
              <View style={styles.weatherInfo}>
                <Text style={styles.condition}>
                  {weatherValues ? getWeatherDescription(weatherValues.weatherCode) : 'Loading...'}
                </Text>
                <Text style={styles.growthStatus}>Active Growth</Text>
              </View>
            </View>
            
            <TouchableOpacity 
              style={styles.locationContainer}
              onPress={() => setShowLocationSearch(true)}
            >
              <Ionicons name="location-sharp" size={16} color="#FFFFFF" />
              <Text style={styles.location}>{location}</Text>
              <Ionicons name="chevron-down" size={16} color="#FFFFFF" />
            </TouchableOpacity>

            {/* Weather Stats */}
            <View style={styles.weatherStats}>
              <View style={styles.weatherStat}>
                <Ionicons name="water" size={20} color="#FFFFFF" />
                <Text style={styles.weatherStatValue}>
                  {weatherValues ? Math.round(weatherValues.humidity) : '--'}%
                </Text>
                <Text style={styles.weatherStatLabel}>Humidity</Text>
              </View>
              
              <View style={styles.weatherStat}>
                <Ionicons name="rainy" size={20} color="#FFFFFF" />
                <Text style={styles.weatherStatValue}>
                  {weatherValues ? Math.round(weatherValues.precipitationProbability) : '--'}%
                </Text>
                <Text style={styles.weatherStatLabel}>Rain</Text>
              </View>
              
              <View style={styles.weatherStat}>
                <FontAwesome5 name="wind" size={18} color="#FFFFFF" />
                <Text style={styles.weatherStatValue}>
                  {weatherValues ? Math.round(weatherValues.windSpeed) : '--'} km/h
                </Text>
                <Text style={styles.weatherStatLabel}>Wind</Text>
              </View>
              
              <View style={styles.weatherStat}>
                <MaterialCommunityIcons name="sprout" size={20} color="#FFFFFF" />
                <Text style={styles.weatherStatValue}>
                  {displaySoilData ? displaySoilData.moisture : '--'}%
                </Text>
                <Text style={styles.weatherStatLabel}>Soil Moisture</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Current Crop Information */}
        {userCrop && (
          <View style={styles.cropInfoCard}>
            <LinearGradient
              colors={['#E8F5E8', '#C8E6C9']}
              style={styles.cropInfoGradient}
            >
              <View style={styles.cropInfoHeader}>
                <Text style={styles.cropInfoEmoji}>
                  {cropDatabase.find(c => c.id === userCrop.crop_id)?.emoji || '🌾'}
                </Text>
                <View style={styles.cropInfoContent}>
                  <Text style={styles.cropInfoName}>{userCrop.crop_name}</Text>
                  <Text style={styles.cropInfoDays}>
                    {plantingDays} days since planting
                  </Text>
                </View>
                <TouchableOpacity 
                  style={styles.changeCropButton}
                  onPress={() => setShowCropModal(true)}
                >
                  <Text style={styles.changeCropText}>Change</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Today's Overview Section */}
        
        {/* Soil Health Analysis Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Soil Health Analysis</Text>
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => navigation.navigate('SoilData', {
                soilData: userSoilData,
                onSave: (newSoilData) => {
                  setUserSoilData(newSoilData);
                }
              })}
            >
              <Text style={styles.editButtonText}>
                {displaySoilData ? 'View Report' : 'Add Soil Data'}
              </Text>
            </TouchableOpacity>
          </View>
          
          {!displaySoilData ? (
            <View style={styles.noDataContainer}>
              <Ionicons name="document-attach" size={40} color="#FFA000" />
              <Text style={styles.noDataText}>No soil data available. Please add soil data for analysis.</Text>
              <TouchableOpacity 
                style={styles.addDataButton}
                onPress={() => navigation.navigate('SoilData', {
                  onSave: (newSoilData) => {
                    setUserSoilData(newSoilData);
                  }
                })}
              >
                <Text style={styles.addDataButtonText}>Add Soil Data</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={styles.moistureLabel}>Moisture Level</Text>
              
              {/* Moisture Progress Bar */}
              <View style={styles.moistureContainer}>
                <View style={styles.moistureBar}>
                  <View 
                    style={[
                      styles.moistureFill,
                      { width: `${Math.min(displaySoilData.moisture, 100)}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.moisturePercentage}>
                  {displaySoilData.moisture}%
                </Text>
              </View>

              {/* Soil Nutrients */}
              <View style={styles.nutrientGrid}>
                <View style={styles.nutrientItem}>
                  <Text style={styles.nutrientLabel}>Nitrogen</Text>
                  <Text style={[styles.nutrientValue, 
                    displaySoilData.nitrogen === 'High' ? styles.nutrientHigh :
                    displaySoilData.nitrogen === 'Medium' ? styles.nutrientMedium : styles.nutrientLow
                  ]}>
                    {displaySoilData.nitrogen}
                  </Text>
                </View>
                <View style={styles.nutrientItem}>
                  <Text style={styles.nutrientLabel}>Phosphorus</Text>
                  <Text style={[styles.nutrientValue,
                    displaySoilData.phosphorus === 'High' ? styles.nutrientHigh :
                    displaySoilData.phosphorus === 'Medium' ? styles.nutrientMedium : styles.nutrientLow
                  ]}>
                    {displaySoilData.phosphorus}
                  </Text>
                </View>
                <View style={styles.nutrientItem}>
                  <Text style={styles.nutrientLabel}>Potassium</Text>
                  <Text style={[styles.nutrientValue,
                    displaySoilData.potassium === 'High' ? styles.nutrientHigh :
                    displaySoilData.potassium === 'Medium' ? styles.nutrientMedium : styles.nutrientLow
                  ]}>
                    {displaySoilData.potassium}
                  </Text>
                </View>
              </View>
            </>
          )}

          {/* Error Message */}
          {error ? (
            <View style={styles.errorContainer}>
              <MaterialCommunityIcons name="alert-circle" size={24} color="#D32F2F" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
        </View>

        {/* AI Advisor Section */}
        <FarmingAI
          weatherData={weatherData}
          userSoilData={userSoilData}
          cropType={userCrop?.crop_id || 'wheat'}
          plantingDays={plantingDays}
          location={location}
          currentLanguage={currentLanguage}
        />

        {/* Agricultural News Section */}
        {agriNews.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Regional Agricultural News</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.newsScroll}>
              {agriNews.map((item, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.newsCard}
                  onPress={() => Linking.openURL(item.url)}
                >
                  {item.image && (
                    <Image 
                      source={{ uri: item.image }} 
                      style={styles.newsImage}
                    />
                  )}
                  <View style={styles.newsContent}>
                    <Text style={styles.newsTitle} numberOfLines={3}>{item.title}</Text>
                    <Text style={styles.newsDescription} numberOfLines={2}>
                      {item.description}
                    </Text>
                    <Text style={styles.newsSource}>{item.source.name}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
        
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  
  // Header
  headerContainer: {
    position: 'relative',
    height: isSmallScreen ? 250 : isTablet ? 320 : 280,
  },
  weatherAnimation: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  header: {
    padding: isSmallScreen ? 15 : 20,
    paddingTop: isSmallScreen ? 50 : 60,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    height: '100%',
    zIndex: 2,
  },
  languageSelector: {
    position: 'absolute',
    top: isSmallScreen ? 15 : 20,
    right: isSmallScreen ? 15 : 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  languageText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 5,
  },
  weatherMain: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: isSmallScreen ? 10 : 15,
    marginTop: 10,
  },
  temperature: {
    fontSize: isSmallScreen ? 36 : isTablet ? 52 : 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  weatherInfo: {
    alignItems: 'flex-end',
  },
  condition: {
    fontSize: isSmallScreen ? 14 : isTablet ? 20 : 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  growthStatus: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#E8F5E8',
    fontWeight: '500',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: isSmallScreen ? 15 : 25,
  },
  location: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#FFFFFF',
    marginLeft: 6,
    marginRight: 4,
    fontWeight: '500',
  },
  weatherStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weatherStat: {
    alignItems: 'center',
  },
  weatherStatValue: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
    marginBottom: 4,
  },
  weatherStatLabel: {
    fontSize: isSmallScreen ? 10 : 12,
    color: '#E8F5E8',
  },

  // Crop Info Card
  cropInfoCard: {
    margin: isSmallScreen ? 12 : 16,
    marginTop: 5,
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cropInfoGradient: {
    padding: isSmallScreen ? 12 : 16,
  },
  cropInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cropInfoEmoji: {
    fontSize: isSmallScreen ? 32 : 40,
    marginRight: 12,
  },
  cropInfoContent: {
    flex: 1,
  },
  cropInfoName: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: 'bold',
    color: '#1B5E20',
    marginBottom: 4,
  },
  cropInfoDays: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#2E7D32',
  },
  changeCropButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  changeCropText: {
    color: '#2E7D32',
    fontSize: 12,
    fontWeight: '600',
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  searchContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: isSmallScreen ? 15 : 20,
    maxHeight: '80%',
  },
  searchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: isSmallScreen ? 15 : 20,
  },
  searchTitle: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: 'bold',
    color: '#333',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: isSmallScreen ? 10 : 12,
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: isSmallScreen ? 14 : 16,
    color: '#333',
  },
  suggestionsList: {
    maxHeight: 300,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: isSmallScreen ? 10 : 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  suggestionText: {
    marginLeft: 10,
    fontSize: isSmallScreen ? 12 : 14,
    color: '#333',
    flex: 1,
  },

  // New Styles for Current Location Button
  currentLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  currentLocationText: {
    marginLeft: 10,
    color: '#2E7D32',
    fontSize: isSmallScreen ? 14 : 15,
    fontWeight: '600',
  },

  // Crop Modal
  cropModalContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: isSmallScreen ? 15 : 20,
    maxHeight: '80%',
  },
  cropModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: isSmallScreen ? 15 : 20,
  },
  cropModalTitle: {
    fontSize: isSmallScreen ? 18 : 20,
    fontWeight: 'bold',
    color: '#333',
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginBottom: 15,
  },
  searchBarInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#333',
  },
  cropsList: {
    maxHeight: 400,
  },
  cropListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  cropListItemActive: {
    backgroundColor: '#E8F5E8',
  },
  cropListEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  cropListInfo: {
    flex: 1,
  },
  cropListName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  cropListNameActive: {
    color: '#2E7D32',
  },
  cropListScientific: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  modalSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 15,
    marginBottom: 8,
  },
  dateInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dateHint: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  saveCropButton: {
    marginTop: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gradientButton: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveCropButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  // Language Modal
  languageModalContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: isSmallScreen ? 15 : 20,
    maxHeight: '60%',
  },
  languageModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: isSmallScreen ? 15 : 20,
  },
  languageModalTitle: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: 'bold',
    color: '#333',
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: isSmallScreen ? 12 : 15,
    marginVertical: 5,
    borderRadius: 8,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  languageOptionActive: {
    backgroundColor: '#E8F5E8',
    borderColor: '#2E7D32',
  },
  languageName: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '600',
    color: '#333',
  },
  languageNameActive: {
    color: '#2E7D32',
  },
  languageNativeName: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#666',
  },
  languageNativeNameActive: {
    color: '#2E7D32',
  },

  // Sections
  section: {
    padding: isSmallScreen ? 15 : 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    backgroundColor: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: isSmallScreen ? 18 : 20,
    fontWeight: 'bold',
    color: '#333',
  },
  editButton: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: isSmallScreen ? 10 : 12,
    paddingVertical: isSmallScreen ? 5 : 6,
    borderRadius: 8,
  },
  editButtonText: {
    color: '#2E7D32',
    fontSize: isSmallScreen ? 11 : 12,
    fontWeight: '600',
  },
  soilType: {
    fontSize: isSmallScreen ? 14 : 16,
    color: '#2E7D32',
    fontWeight: '600',
    marginBottom: 15,
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  overviewItem: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    padding: isSmallScreen ? 12 : 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  overviewLabel: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#666',
    marginBottom: 5,
  },
  overviewValue: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '600',
    color: '#333',
  },
  moistureLabel: {
    fontSize: isSmallScreen ? 14 : 16,
    color: '#333',
    fontWeight: '600',
    marginBottom: 10,
  },
  moistureContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  moistureBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginRight: 10,
    overflow: 'hidden',
  },
  moistureFill: {
    height: '100%',
    backgroundColor: '#2E7D32',
    borderRadius: 4,
  },
  moisturePercentage: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: 'bold',
    color: '#333',
    minWidth: 40,
  },
  nutrientGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  nutrientItem: {
    alignItems: 'center',
    flex: 1,
  },
  nutrientLabel: {
    fontSize: isSmallScreen ? 10 : 12,
    color: '#666',
    marginBottom: 5,
  },
  nutrientValue: {
    fontSize: isSmallScreen ? 12 : 14,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  nutrientHigh: {
    backgroundColor: '#E8F5E8',
    color: '#2E7D32',
  },
  nutrientMedium: {
    backgroundColor: '#FFF3E0',
    color: '#EF6C00',
  },
  nutrientLow: {
    backgroundColor: '#FFEBEE',
    color: '#D32F2F',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    padding: isSmallScreen ? 12 : 15,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#D32F2F',
  },
  errorText: {
    flex: 1,
    fontSize: isSmallScreen ? 12 : 14,
    color: '#D32F2F',
    fontWeight: '500',
    marginLeft: 10,
  },
  noDataContainer: {
    alignItems: 'center',
    padding: isSmallScreen ? 15 : 20,
    backgroundColor: '#FFF8E1',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFE082',
  },
  noDataText: {
    fontSize: isSmallScreen ? 14 : 16,
    color: '#333',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 15,
  },
  addDataButton: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: isSmallScreen ? 15 : 20,
    paddingVertical: isSmallScreen ? 8 : 10,
    borderRadius: 8,
  },
  addDataButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: isSmallScreen ? 12 : 14,
  },

  // News Styles
  newsScroll: {
    marginHorizontal: -5,
  },
  newsCard: {
    width: isSmallScreen ? 240 : 280,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    marginRight: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  newsImage: {
    width: '100%',
    height: isSmallScreen ? 100 : 120,
    backgroundColor: '#eee',
  },
  newsContent: {
    padding: isSmallScreen ? 12 : 15,
  },
  newsTitle: {
    fontSize: isSmallScreen ? 12 : 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    lineHeight: 18,
  },
  newsDescription: {
    fontSize: isSmallScreen ? 10 : 12,
    color: '#666',
    marginBottom: 8,
    lineHeight: 16,
  },
  newsSource: {
    fontSize: isSmallScreen ? 10 : 12,
    color: '#2E7D32',
    fontWeight: '500',
  },
});

export default WeatherAIAnalyzer;