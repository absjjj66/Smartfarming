import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Platform,
  Image,
  Alert,
  Linking,
  TextInput,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import LottieView from 'lottie-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';

const { width } = Dimensions.get('window');

// --- Multilingual Translations ---
const translations = {
  en: {
    title: 'Crop Disease Detection',
    subtitle: 'AI-powered plant health analysis',
    permissionRequired: 'Permission Required',
    permissionMessage: 'Camera permission is needed to capture plant images.',
    galleryPermissionMessage: 'Gallery permission is needed to select plant images.',
    captureError: 'Error',
    captureErrorMessage: 'Failed to capture image. Please try again.',
    uploadErrorMessage: 'Failed to upload image. Please try again.',
    frameText: 'Position plant within frame',
    readyToCapture: 'Ready to capture plant image',
    captureInstructions: 'Ensure good lighting and clear focus on leaves',
    captureButton: 'Capture Photo',
    galleryButton: 'Choose from Gallery',
    permissionNeeded: 'Camera permission required to capture photos',
    imageTitle: 'Captured Plant Image',
    retake: 'Retake',
    analysisComplete: 'Analysis Complete',
    confidence: 'Confidence',
    analysisFailed: 'Analysis Failed',
    aiError: 'AI Error: Please provide a clearer, plant-focused image.',
    diseaseAnalysis: 'Disease Analysis',
    severity: 'Severity',
    description: 'Description',
    timelinePrefix: 'Action required:',
    treatmentTitle: 'Treatment Recommendations',
    organicTitle: 'Organic Solutions',
    chemicalTitle: 'Chemical Treatments',
    preventiveTitle: 'Preventive Measures',
    saveReport: 'Save Report',
    buyMedicines: 'Buy Medicines',
    captureTips: 'Capture Tips',
    tip1: 'Good natural lighting',
    tip2: 'Focus on affected leaves',
    tip3: 'Clear, close-up shots work best',
    tip4: 'Include healthy parts for comparison',
    aiWarning: 'This is an AI-generated analysis. Always consult a local agricultural expert for final confirmation.',
    reportSaved: 'Report Saved',
    reportSavedMessage: 'The analysis has been saved to your device.',
    reportSaveError: 'Failed to save report.',
    analyzing: 'Analyzing...',
    notAPlant: 'This does not appear to be a plant. Please provide an image of a plant.',
    imageBlurry: 'Image is too blurry or unclear. Please retake with better focus.',
    tabImage: 'Analyze by Image',
    tabDesc: 'Analyze by Description',
    descPlaceholder: 'Describe the symptoms... (e.g., "My wheat leaves have yellow spots and a rust-colored powder. The plant type is wheat.")',
    analyzeTextButton: 'Analyze Description',
    textAnalysisError: 'Please describe the symptoms and plant type for analysis.',
    pullToRefresh: 'Pull to refresh analysis in current language',
  },
  hi: {
    title: 'फसल रोग का पता लगाना',
    subtitle: 'एआई-संचालित संयंत्र स्वास्थ्य विश्लेषण',
    permissionRequired: 'अनुमति आवश्यक है',
    permissionMessage: 'पौधों की तस्वीरें लेने के लिए कैमरे की अनुमति आवश्यक है।',
    galleryPermissionMessage: 'पौधों की छवियों का चयन करने के लिए गैलरी की अनुमति आवश्यक है।',
    captureError: 'त्रुटि',
    captureErrorMessage: 'छवि कैप्चर करने में विफल। कृपया पुन: प्रयास करें।',
    uploadErrorMessage: 'छवि अपलोड करने में विफल। कृपया पुन: प्रयास करें।',
    frameText: 'पौधे को फ्रेम के भीतर रखें',
    readyToCapture: 'पौधे की छवि कैप्चर करने के लिए तैयार',
    captureInstructions: 'अच्छी रोशनी और पत्तियों पर स्पष्ट फोकस सुनिश्चित करें',
    captureButton: 'तस्वीर खींचो',
    galleryButton: 'गैलरी से चुनें',
    permissionNeeded: 'तस्वीरें लेने के लिए कैमरे की अनुमति आवश्यक है',
    imageTitle: 'कैप्चर की गई पौधे की छवि',
    retake: 'पुनः लें',
    analysisComplete: 'विश्लेषण पूर्ण',
    confidence: 'आत्मविश्वास',
    analysisFailed: 'विश्लेषण विफल',
    aiError: 'एआई त्रुटि: कृपया एक स्पष्ट, पौधे-केंद्रित छवि प्रदान करें।',
    diseaseAnalysis: 'रोग विश्लेषण',
    severity: 'गंभीरता',
    description: 'विवरण',
    timelinePrefix: 'कार्रवाई आवश्यक:',
    treatmentTitle: 'उपचार की सिफारिशें',
    organicTitle: 'जैविक समाधान',
    chemicalTitle: 'रासायनिक उपचार',
    preventiveTitle: 'निवारक उपाय',
    saveReport: 'रिपोर्ट सहेजें',
    buyMedicines: 'दवाएं खरीदें',
    captureTips: 'कैप्चर टिप्स',
    tip1: 'अच्छी प्राकृतिक रोशनी',
    tip2: 'प्रभावित पत्तियों पर ध्यान दें',
    tip3: 'स्पष्ट, क्लोज-अप शॉट्स सबसे अच्छे काम करते हैं',
    tip4: 'तुलना के लिए स्वस्थ भागों को शामिल करें',
    aiWarning: 'यह एक एआई-जनित विश्लेषण है। अंतिम पुष्टि के लिए हमेशा किसी स्थानीय कृषि विशेषज्ञ से परामर्श लें।',
    reportSaved: 'रिपोर्ट सहेजी गई',
    reportSavedMessage: 'विश्लेषण आपके डिवाइस पर सहेज लिया गया है।',
    reportSaveError: 'रिपोर्ट सहेजने में विफल।',
    analyzing: 'विश्लेषण हो रहा है...',
    notAPlant: 'यह एक पौधा प्रतीत नहीं होता है। कृपया एक पौधे की छवि कैप्चर करें।',
    imageBlurry: 'छवि बहुत धुंधली या अस्पष्ट है। कृपया बेहतर फोकस के साथ पुनः लें।',
    tabImage: 'छवि द्वारा विश्लेषण',
    tabDesc: 'विवरण द्वारा विश्लेषण',
    descPlaceholder: 'लक्षणों का वर्णन करें... (जैसे, "मेरी गेहूं की पत्तियों पर पीले धब्बे और जंग के रंग का पाउडर है। पौधे का प्रकार गेहूं है।")',
    analyzeTextButton: 'विवरण का विश्लेषण करें',
    textAnalysisError: 'कृपया विश्लेषण के लिए लक्षण और पौधे का प्रकार बताएं।',
    pullToRefresh: 'वर्तमान भाषा में विश्लेषण रिफ्रेश करने के लिए खींचें',
  },
  or: {
    title: 'ଫସଲ ରୋଗ ଚିହ୍ନଟ',
    subtitle: 'AI-ଚାଳିତ ଉଦ୍ଭିଦ ସ୍ୱାସ୍ଥ୍ୟ ବିଶ୍ଳେଷଣ',
    permissionRequired: 'ଅନୁମତି ଆବଶ୍ୟକ',
    permissionMessage: 'ଉଦ୍ଭିଦ ଚିତ୍ର ନେବା ପାଇଁ କ୍ୟାମେରା ଅନୁମତି ଆବଶ୍ୟକ |',
    galleryPermissionMessage: 'ଉଦ୍ଭିଦ ଚିତ୍ର ବାଛିବା ପାଇଁ ଗ୍ୟାଲେରୀ ଅନୁମତି ଆବଶ୍ୟକ |',
    captureError: 'ତ୍ରୁଟି',
    captureErrorMessage: 'ଚିତ୍ର ନେବାରେ ବିଫଳ | ଦୟାକରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ |',
    uploadErrorMessage: 'ଚିତ୍ର ଅପଲୋଡ୍ କରିବାରେ ବିଫଳ | ଦୟାକରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ |',
    frameText: 'ଉଦ୍ଭିଦକୁ ଫ୍ରେମ୍ ମଧ୍ୟରେ ରଖନ୍ତୁ',
    readyToCapture: 'ଉଦ୍ଭିଦ ଚିତ୍ର ନେବାକୁ ପ୍ରସ୍ତୁତ',
    captureInstructions: 'ଭଲ ଆଲୋକ ଏବଂ ପତ୍ର ଉପରେ ସ୍ପଷ୍ଟ ଫୋକସ୍ ନିଶ୍ଚିତ କରନ୍ତୁ',
    captureButton: 'ଫଟୋ ନିଅନ୍ତୁ',
    galleryButton: 'ଗ୍ୟାଲେରୀରୁ ବାଛନ୍ତୁ',
    permissionNeeded: 'ଫଟୋ ନେବା ପାଇଁ କ୍ୟାମେରା ଅନୁମତି ଆବଶ୍ୟକ',
    imageTitle: 'ନିଆଯାଇଥିବା ଉଦ୍ଭିଦ ଚିତ୍ର',
    retake: 'ପୁଣି ନିଅନ୍ତୁ',
    analysisComplete: 'ବିଶ୍ଳେଷଣ ସମ୍ପୂର୍ଣ୍ଣ',
    confidence: 'ଆତ୍ମବିଶ୍ୱାସ',
    analysisFailed: 'ବିଶ୍ଳେଷଣ ବିଫଳ',
    aiError: 'AI ତ୍ରୁଟି: ଦୟାକରି ଏକ ସ୍ପଷ୍ଟ, ଉଦ୍ଭିଦ-କେନ୍ଦ୍ରିତ ଚିତ୍ର ପ୍ରଦାନ କରନ୍ତୁ |',
    diseaseAnalysis: 'ରୋଗ ବିଶ୍ଳେଷଣ',
    severity: 'ଗମ୍ଭୀରତା',
    description: 'ବିବରଣୀ',
    timelinePrefix: 'କାର୍ଯ୍ୟାନୁଷ୍ଠାନ ଆବଶ୍ୟକ:',
    treatmentTitle: 'ଚିକିତ୍ସା ସୁପାରିଶ',
    organicTitle: 'ଜୈବିକ ସମାଧାନ',
    chemicalTitle: 'ରାସାୟନିକ ଚିକିତ୍ସା',
    preventiveTitle: 'ପ୍ରତିଷେଧକ ବ୍ୟବସ୍ଥା',
    saveReport: 'ରିପୋର୍ଟ ସେଭ୍ କରନ୍ତୁ',
    buyMedicines: 'ଔଷଧ କିଣନ୍ତୁ',
    captureTips: 'କ୍ୟାପଚର୍ ଟିପ୍ସ',
    tip1: 'ଭଲ ପ୍ରାକୃତିକ ଆଲୋକ',
    tip2: 'ପ୍ରଭାବିତ ପତ୍ର ଉପରେ ଧ୍ୟାନ ଦିଅନ୍ତୁ',
    tip3: 'ସ୍ପଷ୍ଟ, କ୍ଲୋଜ୍-ଅପ୍ ସଟ୍ ସବୁଠାରୁ ଭଲ କାମ କରେ',
    tip4: 'ତୁଳନା ପାଇଁ ସୁସ୍ଥ ଅଂଶ ଅନ୍ତର୍ଭୁକ୍ତ କରନ୍ତୁ',
    aiWarning: 'ଏହା ଏକ AI-ସୃଷ୍ଟ ବିଶ୍ଳେଷଣ | ଚୂଡ଼ାନ୍ତ ନିଶ୍ଚିତକରଣ ପାଇଁ ସର୍ବଦା ଜଣେ ସ୍ଥାନୀୟ କୃଷି ବିଶେଷଜ୍ଞଙ୍କ ସହ ପରାମର୍ଶ କରନ୍ତୁ |',
    reportSaved: 'ରିପୋର୍ଟ ସେଭ୍ ହେଲା',
    reportSavedMessage: 'ବିଶ୍ଳେଷଣଟି ଆପଣଙ୍କ ଡିଭାଇସରେ ସେଭ୍ ହୋଇଛି |',
    reportSaveError: 'ରିପୋର୍ଟ ସେଭ୍ କରିବାରେ ବିଫଳ |',
    analyzing: 'ବିଶ୍ଳେଷଣ କରାଯାଉଛି...',
    notAPlant: 'ଏହା ଏକ ଉଦ୍ଭିଦ ପରି ମନେହୁଏ ନାହିଁ | ଦୟାକରି ଏକ ଉଦ୍ଭିଦର ଚିତ୍ର ପ୍ରଦାନ କରନ୍ତୁ |',
    imageBlurry: 'ଚିତ୍ରଟି ଅତ୍ୟଧିକ ଝାପ୍ସା କିମ୍ବା ଅସ୍ପଷ୍ଟ | ଦୟାକରି ଭଲ ଫୋକସ୍ ସହିତ ପୁଣି ନିଅନ୍ତୁ |',
    tabImage: 'ଚିତ୍ର ଦ୍ୱାରା ବିଶ୍ଳେଷଣ',
    tabDesc: 'ବିବରଣୀ ଦ୍ୱାରା ବିଶ୍ଳେଷଣ',
    descPlaceholder: 'ଲକ୍ଷଣଗୁଡିକ ବର୍ଣ୍ଣନା କରନ୍ତୁ... (ଯେପରି, "ମୋର ଗହମ ପତ୍ରରେ ହଳଦିଆ ଦାଗ ଏବଂ ଏକ କଳଙ୍କି ରଙ୍ଗର ପାଉଡର ଅଛି। ଉଦ୍ଭିଦର ପ୍ରକାର ହେଉଛି ଗହମ।")',
    analyzeTextButton: 'ବିବରଣୀ ବିଶ୍ଳେଷଣ କରନ୍ତୁ',
    textAnalysisError: 'ବିଶ୍ଳେଷଣ ପାଇଁ ଦୟାକରି ଲକ୍ଷଣ ଏବଂ ଉଦ୍ଭିଦ ପ୍ରକାର ବର୍ଣ୍ଣନା କରନ୍ତୁ |',
    pullToRefresh: 'ବର୍ତ୍ତମାନର ଭାଷାରେ ବିଶ୍ଳେଷଣ ରିଫ୍ରେସ୍ କରିବା ପାଇଁ ଟାଣନ୍ତୁ',
  },
  te: {
    title: 'పంట వ్యాధి నిర్ధారణ',
    subtitle: 'AI-ఆధారిత మొక్కల ఆరోగ్య విశ్లేషణ',
    permissionRequired: 'అనుమతి అవసరం',
    permissionMessage: 'మొక్కల చిత్రాలను తీయడానికి కెమెరా అనుమతి అవసరం.',
    galleryPermissionMessage: 'మొక్కల చిత్రాలను ఎంచుకోవడానికి గ్యాలరీ అనుమతి అవసరం.',
    captureError: 'లోపం',
    captureErrorMessage: 'చిత్రాన్ని తీయడంలో విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    uploadErrorMessage: 'చిత్రాన్ని అప్‌లోడ్ చేయడంలో విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    frameText: 'మొక్కను ఫ్రేమ్‌లో ఉంచండి',
    readyToCapture: 'మొక్క చిత్రాన్ని తీయడానికి సిద్ధంగా ఉంది',
    captureInstructions: 'మంచి లైటింగ్ మరియు ఆకులపై స్పష్టమైన ఫోకస్ ఉండేలా చూసుకోండి',
    captureButton: 'ఫోటో తీయండి',
    galleryButton: 'గ్యాలరీ నుండి ఎంచుకోండి',
    permissionNeeded: 'ఫోటోలు తీయడానికి కెమెరా అనుమతి అవసరం',
    imageTitle: 'తీసిన మొక్క చిత్రం',
    retake: 'మళ్లీ తీయండి',
    analysisComplete: 'విశ్లేషణ పూర్తయింది',
    confidence: 'విశ్వాసం',
    analysisFailed: 'విశ్లేషణ విఫలమైంది',
    aiError: 'AI లోపం: దయచేసి స్పష్టమైన, మొక్క-కేంద్రీకృత చిత్రాన్ని అందించండి.',
    diseaseAnalysis: 'వ్యాధి విశ్లేషణ',
    severity: 'తీవ్రత',
    description: 'వివరణ',
    timelinePrefix: 'చర్య అవసరం:',
    treatmentTitle: 'చికిత్స సిఫార్సులు',
    organicTitle: 'సేంద్రీయ పరిష్కారాలు',
    chemicalTitle: 'రసాయన చికిత్సలు',
    preventiveTitle: 'నివారణ చర్యలు',
    saveReport: 'నివేదికను సేవ్ చేయండి',
    buyMedicines: 'మందులు కొనండి',
    captureTips: 'క్యాప్చర్ చిట్కాలు',
    tip1: 'మంచి సహజ కాంతి',
    tip2: 'ప్రభావిత ఆకులపై దృష్టి పెట్టండి',
    tip3: 'స్పష్టమైన, క్లోజ్-అప్ షాట్‌లు ఉత్తమంగా పనిచేస్తాయి',
    tip4: 'పోలిక కోసం ఆరోగ్యకరమైన భాగాలను చేర్చండి',
    aiWarning: 'ఇది AI- రూపొందించిన విశ్లేషణ. తుది నిర్ధారణ కోసం ఎల్లప్పుడూ స్థానిక వ్యవసాయ నిపుణుడిని సంప్రదించండి.',
    reportSaved: 'నివేదిక సేవ్ చేయబడింది',
    reportSavedMessage: 'విశ్లేషణ మీ పరికరంలో సేవ్ చేయబడింది.',
    reportSaveError: 'నివేదికను సేవ్ చేయడంలో విఫలమైంది.',
    analyzing: 'చిత్రం విశ్లేషించబడుతోంది...',
    notAPlant: 'ఇది మొక్కలా కనిపించడం లేదు. దయచేసి మొక్క చిత్రాన్ని అందించండి.',
    imageBlurry: 'చిత్రం చాలా అస్పష్టంగా ఉంది. దయచేసి మెరుగైన ఫోకస్‌తో మళ్లీ తీయండి.',
    tabImage: 'చిత్రం ద్వారా విశ్లేషణ',
    tabDesc: 'వివరణ ద్వారా విశ్లేషణ',
    descPlaceholder: 'లక్షణాలను వివరించండి... (ఉదా., "నా గోధుమ ఆకులపై పసుపు మచ్చలు మరియు తుప్పు రంగు పొడి ఉన్నాయి. మొక్క రకం గోధుమ.")',
    analyzeTextButton: 'వివరణను విశ్లేషించండి',
    textAnalysisError: 'దయచేసి విశ్లేషణ కోసం లక్షణాలు మరియు మొక్క రకాన్ని వివరించండి.',
    pullToRefresh: 'ప్రస్తుత భాషలో విశ్లేషణను రిఫ్రెష్ చేయడానికి లాగండి',
  },
};
// --- End Translations ---

// --- API Key ---
const GEMINI_API_KEY = 'AIzaSyCctMxFS_Rs-QRtBE1FYLG0csdGYe3-tDs';
// --- End API Key ---

const CropDetectionScreen = ({ route, navigation }) => {
  const [capturedImage, setCapturedImage] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const [refreshing, setRefreshing] = useState(false);

  // --- New states for text analysis ---
  const [analysisMode, setAnalysisMode] = useState('image');
  const [diseaseDescription, setDiseaseDescription] = useState('');

  // --- Store original data for re-analysis ---
  const [originalImageBase64, setOriginalImageBase64] = useState(null);
  const [originalDescription, setOriginalDescription] = useState('');

  // --- Get language from AsyncStorage with focus listener ---
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      loadLanguagePreference();
    }
  }, [isFocused]);

  const loadLanguagePreference = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem('userLanguage') || 'en';
      setCurrentLanguage(savedLanguage);
    } catch (error) {
      console.error('Error loading language preference:', error);
    }
  };

  const t = useCallback((key) => {
    return translations[currentLanguage]?.[key] || translations.en[key] || key;
  }, [currentLanguage]);

  // Request camera permission
  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, []);

  // --- Refresh analysis function ---
  const refreshAnalysis = async () => {
    if (analysisMode === 'image' && originalImageBase64) {
      await analyzeImageWithGemini(originalImageBase64);
    } else if (analysisMode === 'text' && originalDescription) {
      await analyzeTextWithGemini(originalDescription);
    }
  };

  // --- Pull to refresh handler ---
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refreshAnalysis().finally(() => {
      setRefreshing(false);
    });
  }, [analysisMode, originalImageBase64, originalDescription, currentLanguage]);

  // --- AI Image Analysis Function ---
  const analyzeImageWithGemini = async (base64Data) => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisResult(null);
    
    // Store the original image for refresh
    if (base64Data) {
      setOriginalImageBase64(base64Data);
    }
    
    const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const prompt = `You are an expert plant pathologist. Analyze the provided image.
Respond in language code: ${currentLanguage}

CRITICAL: You MUST respond with a single, valid JSON object. Do not add any text before or after the JSON.
The JSON object must follow this exact schema:
{
  "isPlant": boolean,
  "isClear": boolean,
  "rejectionMessage": "string or null",
  "diseaseData": {
    "diseaseName": "string or 'Healthy'",
    "confidence": "string",
    "plantType": "string",
    "severity": "string",
    "description": "string",
    "treatment": {
      "organic": ["string", ...],
      "chemical": ["string", ...],
      "preventive": ["string", ...]
    },
    "timeline": "string"
  }
}

INSTRUCTIONS:
1.  **isPlant**: First, determine if the image is a plant or leaf. If not (e.g., a person, car, animal), set \`isPlant: false\`, set \`rejectionMessage: "${t('notAPlant')}"\`, and leave \`diseaseData\` as null.
2.  **isClear**: If it IS a plant, determine if the image is clear enough for analysis. If it is blurry, dark, or too far away, set \`isClear: false\`, set \`rejectionMessage: "${t('imageBlurry')}"\`, and leave \`diseaseData\` as null.
3.  **Analysis**: If \`isPlant: true\` AND \`isClear: true\`:
    a.  Identify the \`plantType\` (e.g., "Wheat", "Tomato", "Rice").
    b.  Identify the \`diseaseName\`. If the plant is healthy, set \`diseaseName: "Healthy"\`.
    c.  Set \`confidence\` (e.g., "92%").
    d.  Set \`severity\` (e.g., "Low", "Moderate", "High", or "N/A" if healthy).
    e.  Write a brief \`description\` of the disease.
    f.  Provide 2-3 bullet points for each \`treatment\` category.
    g.  Provide a \`timeline\` for action (e.g., "Treat within 3-5 days").
`;

    try {
      const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Data
                }
              }
            ]
          }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 4096,
          }
        })
      });

      if (!response.ok) {
        const errorBody = await response.json();
        throw new Error(errorBody.error?.message || 'API request failed');
      }

      const responseData = await response.json();
      console.log("[Google AI Response]:", JSON.stringify(responseData, null, 2));

      const candidate = responseData.candidates?.[0];
      const aiText = candidate?.content?.parts?.[0]?.text;

      if (aiText) {
        const jsonMatch = aiText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const aiJson = JSON.parse(jsonMatch[0]);

          if (aiJson.isPlant === false || aiJson.isClear === false) {
            throw new Error(aiJson.rejectionMessage || t('aiError'));
          }
          if (aiJson.diseaseData) {
            setAnalysisResult(aiJson.diseaseData);
            return;
          }
        }
      }
      throw new Error("AI returned an invalid response.");

    } catch (error) {
      console.error('AI Analysis Error:', error);
      setAnalysisError(error.message || t('aiError'));
      setCapturedImage(null);
      setAnalysisResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // --- AI Text Analysis Function ---
  const analyzeTextWithGemini = async (description = null) => {
    const textToAnalyze = description || diseaseDescription;
    
    if (textToAnalyze.length < 10) {
      setAnalysisError(t('textAnalysisError'));
      return;
    }
    
    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisResult(null);
    setCapturedImage(null);
    
    // Store the original description for refresh
    if (!description) {
      setOriginalDescription(textToAnalyze);
    }
    
    const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const prompt = `You are an expert plant pathologist.
The farmer provides this text description of plant symptoms: "${textToAnalyze}"

Respond in language code: ${currentLanguage}

CRITICAL: You MUST respond with a single, valid JSON object. Do not add any text before or after the JSON.
The JSON object must follow this exact schema:
{
  "diseaseData": {
    "diseaseName": "string or 'Unknown'",
    "confidence": "string",
    "plantType": "string",
    "severity": "string",
    "description": "string",
    "treatment": {
      "organic": ["string", ...],
      "chemical": ["string", ...],
      "preventive": ["string", ...]
    },
    "timeline": "string"
  }
}

INSTRUCTIONS:
1.  **Analysis**:
    a.  Identify the \`plantType\` from the description (e.g., "Wheat", "Tomato", "Unknown").
    b.  Identify the most likely \`diseaseName\`. If you cannot determine, set \`diseaseName: "Unknown"\`.
    c.  Set \`confidence\` (e.g., "75% (based on description)").
    d.  Set \`severity\` (e.g., "Moderate", "Unknown").
    e.  Write a brief \`description\` of the suspected disease.
    f.  Provide 2-3 bullet points for each \`treatment\` category.
    g.  Provide a \`timeline\` for action (e.g., "Immediate inspection recommended").
`;

    try {
      const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 4096,
          }
        })
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const responseData = await response.json();
      console.log("[Google AI Response]:", JSON.stringify(responseData, null, 2));

      const candidate = responseData.candidates?.[0];
      const aiText = candidate?.content?.parts?.[0]?.text;

      if (aiText) {
        const jsonMatch = aiText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const aiJson = JSON.parse(jsonMatch[0]);
          if (aiJson.diseaseData) {
            setAnalysisResult(aiJson.diseaseData);
            return;
          }
        }
      }
      throw new Error("AI returned an invalid response.");

    } catch (error) {
      console.error('AI Text Analysis Error:', error);
      setAnalysisError(error.message || t('aiError'));
      setAnalysisResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleOpenCamera = async () => {
    if (!permission?.granted) {
      const permissionResult = await requestPermission();
      if (!permissionResult.granted) {
        Alert.alert(t('permissionRequired'), t('permissionMessage'));
        return;
      }
    }
    setIsCameraActive(true);
  };

  const handleCaptureImage = async () => {
    if (cameraRef.current) {
      setIsAnalyzing(true);
      setAnalysisError(null);
      setAnalysisResult(null);
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: true,
        });
        setCapturedImage(photo.uri);
        setIsCameraActive(false);
        await analyzeImageWithGemini(photo.base64);
      } catch (error) {
        setAnalysisError(error.message || t('captureErrorMessage'));
        console.error('Capture or Analysis error:', error);
        setCapturedImage(null);
        setAnalysisResult(null);
        setIsAnalyzing(false);
      }
    }
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('permissionRequired'), t('galleryPermissionMessage'));
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisResult(null);
    
    try {
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled) {
        setCapturedImage(result.assets[0].uri);
        await analyzeImageWithGemini(result.assets[0].base64);
      } else {
        setIsAnalyzing(false);
      }
    } catch (error) {
      setAnalysisError(error.message || t('uploadErrorMessage'));
      console.error('Gallery pick or Analysis error:', error);
      setCapturedImage(null);
      setAnalysisResult(null);
      setIsAnalyzing(false);
    }
  };

  const handleRetakePhoto = () => {
    setCapturedImage(null);
    setAnalysisResult(null);
    setIsCameraActive(false);
    setAnalysisError(null);
    setDiseaseDescription('');
    setOriginalImageBase64(null);
    setOriginalDescription('');
  };

  const handleCloseCamera = () => {
    setIsCameraActive(false);
  };

  const handleSaveReport = async () => {
    if (!analysisResult) return;
    try {
      const reportKey = `@saved_crop_reports_${analysisResult.diseaseName}_${new Date().getTime()}`;
      await AsyncStorage.setItem(reportKey, JSON.stringify(analysisResult));
      Alert.alert(t('reportSaved'), t('reportSavedMessage'));
    } catch (e) {
      console.error('Failed to save report:', e);
      Alert.alert(t('captureError'), t('reportSaveError'));
    }
  };

  // FIXED: Medicine search now uses English queries
  const handleBuyMedicines = () => {
    if (!analysisResult || !analysisResult.treatment.chemical[0]) {
      Alert.alert(t('captureError'), "No chemical treatments suggested.");
      return;
    }
    
    // Extract the first chemical treatment and convert to English search query
    const chemicalTreatment = analysisResult.treatment.chemical[0];
    
    // Simple translation mapping for common terms
    const translationMap = {
      // Hindi to English
      'फफूंदनाशक': 'fungicide',
      'कीटनाशक': 'pesticide',
      'रोगनाशक': 'disease control',
      'छिड़काव': 'spray',
      // Odia to English  
      'ଫଙ୍ଗାଇସାଇଡ୍': 'fungicide',
      'କୀଟନାଶକ': 'pesticide',
      // Telugu to English
      'ఫంగిసైడ్': 'fungicide',
      'పీడనాశకి': 'pesticide',
      'స్ప్రే': 'spray'
    };
    
    // Convert to English search query
    let searchQuery = chemicalTreatment
      .split('(')[0] // Remove anything in parentheses
      .trim()
      .split(' ')
      .map(word => translationMap[word] || word)
      .join(' ');
    
    // Fallback: If the query seems non-English, use a generic search
    const nonEnglishRegex = /[^\x00-\x7F]/;
    if (nonEnglishRegex.test(searchQuery)) {
      searchQuery = `${analysisResult.diseaseName} treatment chemical`;
    }
    
    const url = `https://www.google.com/search?q=buy ${encodeURIComponent(searchQuery)} online in India`;
    Linking.openURL(url);
  };

  // Camera View
  if (isCameraActive && permission?.granted) {
    return (
      <View style={styles.cameraContainer}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="back"
        >
          <View style={styles.cameraOverlay}>
            <TouchableOpacity 
              style={styles.closeCameraButton}
              onPress={handleCloseCamera}
            >
              <Ionicons name="close" size={30} color="#FFFFFF" />
            </TouchableOpacity>
            
            <View style={styles.cameraFrame}>
              <View style={styles.cameraFrameBorder} />
              <Text style={styles.cameraFrameText}>{t('frameText')}</Text>
            </View>
            
            <TouchableOpacity 
              style={styles.captureButtonCamera}
              onPress={handleCaptureImage}
            >
              <View style={styles.captureButtonInner} />
            </TouchableOpacity>
          </View>
        </CameraView>
      </View>
    );
  }

  return (
    <LinearGradient 
      colors={['#E8F5E9', '#F1F8E9', '#F9FBE7']} 
      style={styles.gradientBackground}
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#E8F5E9" />
        
        {/* Header with Profile Navigation */}
        <LinearGradient
          colors={['#2E7D32', '#4CAF50']}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.headerTitleContainer}>
              <Text style={styles.headerTitle}>{t('title')}</Text>
              <Text style={styles.headerSubtitle}>{t('subtitle')}</Text>
            </View>
            <TouchableOpacity 
              style={styles.profileButton}
              onPress={() => navigation.navigate('Profile')}
            >
              <LinearGradient
                colors={['#FFFFFF', '#F5F5F5']}
                style={styles.profileGradient}
              >
                <Ionicons name="person" size={20} color="#4CAF50" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#4CAF50']}
              tintColor="#4CAF50"
              title={t('pullToRefresh')}
              titleColor="#666"
            />
          }
        >
          
          {/* Mode Selection Tabs */}
          <View style={styles.modeTabs}>
            <TouchableOpacity 
              style={[styles.modeTab, analysisMode === 'image' && styles.modeTabActive]}
              onPress={() => setAnalysisMode('image')}
            >
              <Ionicons name="camera" size={20} color={analysisMode === 'image' ? '#FFFFFF' : '#4CAF50'} />
              <Text style={[styles.modeTabText, analysisMode === 'image' && styles.modeTabTextActive]}>
                {t('tabImage')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.modeTab, analysisMode === 'text' && styles.modeTabActive]}
              onPress={() => setAnalysisMode('text')}
            >
              <Ionicons name="document-text" size={20} color={analysisMode === 'text' ? '#FFFFFF' : '#4CAF50'} />
              <Text style={[styles.modeTabText, analysisMode === 'text' && styles.modeTabTextActive]}>
                {t('tabDesc')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Refresh Hint */}
          {analysisResult && !isAnalyzing && (
            <View style={styles.refreshHint}>
              <Ionicons name="refresh-circle" size={16} color="#4CAF50" />
              <Text style={styles.refreshHintText}>{t('pullToRefresh')}</Text>
            </View>
          )}

          {/* Analysis Error Box */}
          {analysisError && !isAnalyzing && (
            <View style={[styles.section, {paddingTop: 0}]}>
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={20} color="#D32F2F" />
                <Text style={styles.errorText}>{analysisError}</Text>
                <TouchableOpacity onPress={() => setAnalysisError(null)}>
                  <Ionicons name="close" size={20} color="#D32F2F" />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* IMAGE ANALYSIS UI */}
          {analysisMode === 'image' && (
            <View style={styles.section}>
              <LinearGradient
                colors={['#FFFFFF', '#F8FFF8']}
                style={styles.card}
              >
                {!capturedImage ? (
                  <View style={styles.cameraPlaceholder}>
                    <View style={styles.cameraIconContainer}>
                      <Ionicons name="leaf" size={50} color="#4CAF50" />
                    </View>
                    <Text style={styles.cameraText}>{t('readyToCapture')}</Text>
                    <Text style={styles.cameraSubtext}>{t('captureInstructions')}</Text>
                    
                    <View style={styles.buttonRow}>
                      <TouchableOpacity 
                        style={styles.captureButton}
                        onPress={handleOpenCamera}
                      >
                        <LinearGradient
                          colors={['#2E7D32', '#4CAF50']}
                          style={styles.captureButtonGradient}
                        >
                          <Ionicons name="camera-outline" size={24} color="#FFFFFF" />
                          <Text style={styles.captureButtonText}>{t('captureButton')}</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={styles.captureButton}
                        onPress={handlePickImage}
                      >
                        <LinearGradient
                          colors={['#4CAF50', '#66BB6A']}
                          style={styles.captureButtonGradient}
                        >
                          <Ionicons name="images-outline" size={24} color="#FFFFFF" />
                          <Text style={styles.captureButtonText}>{t('galleryButton')}</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                    
                  </View>
                ) : (
                  <View style={styles.imageSection}>
                    <Text style={styles.imageSectionTitle}>{t('imageTitle')}</Text>
                    <View style={styles.imageContainer}>
                      <Image 
                        source={{ uri: capturedImage }} 
                        style={styles.capturedImage}
                        resizeMode="cover"
                      />
                      <View style={styles.imageOverlay}>
                        <TouchableOpacity 
                          style={styles.retakeButton}
                          onPress={handleRetakePhoto}
                        >
                          <Ionicons name="refresh" size={20} color="#FFFFFF" />
                          <Text style={styles.retakeText}>{t('retake')}</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                )}
              </LinearGradient>
            </View>
          )}

          {/* TEXT ANALYSIS UI */}
          {analysisMode === 'text' && (
            <View style={styles.section}>
              <LinearGradient
                colors={['#FFFFFF', '#F8FFF8']}
                style={styles.card}
              >
                <View style={styles.cameraPlaceholder}>
                  <View style={styles.cameraIconContainer}>
                    <Ionicons name="document-text" size={50} color="#4CAF50" />
                  </View>
                  <Text style={styles.cameraText}>{t('tabDesc')}</Text>
                  <Text style={styles.cameraSubtext}>{t('descPlaceholder')}</Text>
                  
                  <TextInput
                    style={styles.textInput}
                    multiline
                    numberOfLines={6}
                    placeholder={t('descPlaceholder')}
                    value={diseaseDescription}
                    onChangeText={setDiseaseDescription}
                    placeholderTextColor="#999"
                  />

                  <TouchableOpacity 
                    style={[styles.captureButton, {width: '100%', marginTop: 20}]}
                    onPress={() => analyzeTextWithGemini()}
                  >
                    <LinearGradient
                      colors={['#2E7D32', '#4CAF50']}
                      style={styles.captureButtonGradient}
                    >
                      <Ionicons name="analytics-outline" size={24} color="#FFFFFF" />
                      <Text style={styles.captureButtonText}>{t('analyzeTextButton')}</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </View>
          )}

          {/* LOADING INDICATOR */}
          {isAnalyzing && (
            <View style={styles.analysisOverlayGlobal}>
              <LottieView
                source={require('../assets/lottie-load.json')}
                autoPlay
                loop
                style={styles.analysisLottie}
              />
              <Text style={styles.analysisTextGlobal}>{t('analyzing')}</Text>
            </View>
          )}

          {/* ANALYSIS RESULTS */}
          {analysisResult && !isAnalyzing && (
            <>
              {/* AI Warning Box */}
              <View style={styles.section}>
                <View style={styles.aiWarningBox}>
                  <Ionicons name="information-circle-outline" size={24} color="#455A64" />
                  <Text style={styles.aiWarningText}>{t('aiWarning')}</Text>
                </View>
              </View>

              {/* Disease Identification */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('diseaseAnalysis')}</Text>
                <LinearGradient
                  colors={['#FFFFFF', '#F8FFF8']}
                  style={styles.card}
                >
                  <View style={styles.diseaseHeader}>
                    <View style={styles.diseaseInfo}>
                      <Text style={styles.diseaseName}>{analysisResult.diseaseName}</Text>
                      <Text style={styles.plantType}>{analysisResult.plantType}</Text>
                    </View>
                    <LinearGradient
                      colors={analysisResult.severity === 'High' ? ['#FF5252', '#FF6B6B'] : 
                              analysisResult.severity === 'Moderate' ? ['#FF9800', '#FFB74D'] : 
                              ['#4CAF50', '#66BB6A']}
                      style={styles.severityBadge}
                    >
                      <Text style={styles.severityText}>{analysisResult.severity}</Text>
                    </LinearGradient>
                  </View>

                  <View style={styles.confidenceContainer}>
                    <Text style={styles.confidenceLabel}>{t('confidence')}: </Text>
                    <Text style={styles.confidenceValue}>{analysisResult.confidence}</Text>
                  </View>

                  <Text style={styles.descriptionTitle}>{t('description')}</Text>
                  <Text style={styles.descriptionText}>{analysisResult.description}</Text>

                  <View style={styles.urgencyAlert}>
                    <Ionicons name="time" size={20} color="#E65100" />
                    <Text style={styles.urgencyText}>{t('timelinePrefix')} {analysisResult.timeline}</Text>
                  </View>
                </LinearGradient>
              </View>

              {/* Treatment Recommendations */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('treatmentTitle')}</Text>

                {/* Organic Treatments */}
                <View style={styles.treatmentCard}>
                  <LinearGradient
                    colors={['#E8F5E8', '#C8E6C9']}
                    style={styles.treatmentHeader}
                  >
                    <Ionicons name="leaf" size={20} color="#2E7D32" />
                    <Text style={styles.treatmentTitle}>{t('organicTitle')}</Text>
                  </LinearGradient>
                  <View style={styles.treatmentContent}>
                    {analysisResult.treatment.organic.map((treatment, index) => (
                      <View key={index} style={styles.treatmentItem}>
                        <View style={[styles.bulletPoint, { backgroundColor: '#2E7D32' }]} />
                        <Text style={styles.treatmentText}>{treatment}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                {/* Chemical Treatments */}
                <View style={styles.treatmentCard}>
                  <LinearGradient
                    colors={['#E3F2FD', '#BBDEFB']}
                    style={styles.treatmentHeader}
                  >
                    <Ionicons name="flask" size={20} color="#1565C0" />
                    <Text style={styles.treatmentTitle}>{t('chemicalTitle')}</Text>
                  </LinearGradient>
                  <View style={styles.treatmentContent}>
                    {analysisResult.treatment.chemical.map((treatment, index) => (
                      <View key={index} style={styles.treatmentItem}>
                        <View style={[styles.bulletPoint, { backgroundColor: '#1565C0' }]} />
                        <Text style={styles.treatmentText}>{treatment}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                {/* Preventive Measures */}
                <View style={styles.treatmentCard}>
                  <LinearGradient
                    colors={['#FFF3E0', '#FFE0B2']}
                    style={styles.treatmentHeader}
                  >
                    <Ionicons name="shield-checkmark" size={20} color="#E65100" />
                    <Text style={styles.treatmentTitle}>{t('preventiveTitle')}</Text>
                  </LinearGradient>
                  <View style={styles.treatmentContent}>
                    {analysisResult.treatment.preventive.map((measure, index) => (
                      <View key={index} style={styles.treatmentItem}>
                        <View style={[styles.bulletPoint, { backgroundColor: '#E65100' }]} />
                        <Text style={styles.treatmentText}>{measure}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.section}>
                <View style={styles.actionButtons}>
                  <TouchableOpacity style={styles.secondaryButton} onPress={handleSaveReport}>
                    <LinearGradient
                      colors={['#6D4C41', '#8D6E63']}
                      style={styles.buttonGradient}
                    >
                      <Ionicons name="document-text" size={20} color="#FFFFFF" />
                      <Text style={styles.buttonText}>{t('saveReport')}</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.primaryButton} onPress={handleBuyMedicines}>
                    <LinearGradient
                      colors={['#2E7D32', '#4CAF50']}
                      style={styles.buttonGradient}
                    >
                      <Ionicons name="cart" size={20} color="#FFFFFF" />
                      <Text style={styles.buttonText}>{t('buyMedicines')}</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}

          {/* Tips Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('captureTips')}</Text>
            <LinearGradient
              colors={['#E3F2FD', '#BBDEFB']}
              style={styles.tipsCard}
            >
              <View style={styles.tipItem}>
                <Ionicons name="sunny" size={20} color="#1565C0" />
                <Text style={styles.tipText}>{t('tip1')}</Text>
              </View>
              <View style={styles.tipItem}>
                <Ionicons name="crop" size={20} color="#1565C0" />
                <Text style={styles.tipText}>{t('tip2')}</Text>
              </View>
              <View style={styles.tipItem}>
                <Ionicons name="scan" size={20} color="#1565C0" />
                <Text style={styles.tipText}>{t('tip3')}</Text>
              </View>
              <View style={styles.tipItem}>
                <Ionicons name="color-palette" size={20} color="#1565C0" />
                <Text style={styles.tipText}>{t('tip4')}</Text>
              </View>
            </LinearGradient>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBackground: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    paddingBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: '#2E7D32',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#E8F5E8',
    textAlign: 'center',
    marginTop: 2,
  },
  profileButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  profileGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2E7D32',
    marginBottom: 12,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 4,
    margin: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  modeTab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  modeTabActive: {
    backgroundColor: '#4CAF50',
    shadowColor: '#2E7D32',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  modeTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
  },
  modeTabTextActive: {
    color: '#FFFFFF',
  },
  refreshHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    backgroundColor: '#F1F8E9',
    marginHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  refreshHintText: {
    fontSize: 12,
    color: '#4CAF50',
    marginLeft: 6,
    fontWeight: '500',
  },
  cameraPlaceholder: {
    alignItems: 'center',
    padding: 10,
  },
  cameraIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E8F5E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  cameraText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 8,
    textAlign: 'center',
  },
  cameraSubtext: {
    fontSize: 14,
    color: '#6C757D',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  captureButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#2E7D32',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    flex: 1,
    marginHorizontal: 8,
  },
  captureButtonGradient: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  captureButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  textInput: {
    width: '100%',
    height: 120,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
    color: '#333',
  },
  imageSection: {
    alignItems: 'center',
  },
  imageSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 16,
    textAlign: 'center',
  },
  imageContainer: {
    width: '100%',
    height: 250,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    position: 'relative',
    backgroundColor: '#eee',
  },
  capturedImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  imageOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  retakeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  retakeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  analysisOverlayGlobal: {
    padding: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  analysisLottie: {
    width: 200,
    height: 200,
  },
  analysisTextGlobal: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 10,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#D32F2F',
    width: '100%',
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: '#D32F2F',
    fontWeight: '500',
    marginLeft: 10,
  },
  aiWarningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#ECEFF1',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#455A64',
  },
  aiWarningText: {
    flex: 1,
    fontSize: 13,
    color: '#455A64',
    fontWeight: '500',
    marginLeft: 10,
    lineHeight: 18,
  },
  diseaseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  diseaseInfo: {
    flex: 1,
  },
  diseaseName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2E7D32',
    marginBottom: 4,
  },
  plantType: {
    fontSize: 14,
    color: '#6C757D',
    fontWeight: '500',
  },
  severityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginLeft: 8,
  },
  severityText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  confidenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#E3F2FD',
    padding: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  confidenceLabel: {
    fontSize: 14,
    color: '#1565C0',
    fontWeight: '500',
  },
  confidenceValue: {
    fontSize: 14,
    color: '#1565C0',
    fontWeight: '700',
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: '#495057',
    lineHeight: 20,
    marginBottom: 16,
  },
  urgencyAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
    gap: 8,
  },
  urgencyText: {
    fontSize: 13,
    color: '#E65100',
    fontWeight: '500',
    flex: 1,
  },
  treatmentCard: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  treatmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  treatmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  treatmentContent: {
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  treatmentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  bulletPoint: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
  },
  treatmentText: {
    fontSize: 14,
    color: '#495057',
    lineHeight: 20,
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#2E7D32',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#6D4C41',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonGradient: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  tipsCard: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  tipText: {
    fontSize: 14,
    color: '#1565C0',
    fontWeight: '500',
    flex: 1,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: 'black',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'space-between',
    padding: 20,
  },
  closeCameraButton: {
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 8,
  },
  cameraFrame: {
    alignSelf: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  cameraFrameBorder: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  cameraFrameText: {
    color: '#FFFFFF',
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
  },
  captureButtonCamera: {
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 50,
    padding: 4,
    marginBottom: 30,
  },
  captureButtonInner: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FFFFFF',
  },
});

export default CropDetectionScreen;