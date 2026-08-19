import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Linking,
  Dimensions,
} from 'react-native';
import LottieView from 'lottie-react-native';
import { Ionicons } from '@expo/vector-icons';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const isSmallScreen = screenWidth < 375;
const isTablet = screenWidth > 768;

// Translations (no change)
const translations = {
  en: {
    aiFarmingAdvisor: 'AI Farming Advisor',
    analyzing: 'Analyzing farm conditions...',
    farmingTips: 'Farming Tips',
    watchVideos: 'Watch Videos',
    readArticles: 'Read Articles',
    recommended: 'Recommended',
    analysisFailed: 'Analysis Failed',
    analysisError: "I couldn't generate a personalized analysis at this time. This is often due to a network or API configuration issue.",
    tryAgain: 'Please try again later.',
  },
  hi: {
    aiFarmingAdvisor: 'एआई खेती सलाहकार',
    analyzing: 'खेत की स्थिति का विश्लेषण...',
    farmingTips: 'खेती के टिप्स',
    watchVideos: 'वीडियो देखें',
    readArticles: 'लेख पढ़ें',
    recommended: 'अनुशंसित',
    analysisFailed: 'विश्लेषण विफल',
    analysisError: 'मैं इस समय व्यक्तिगत विश्लेषण उत्पन्न नहीं कर सका। यह अक्सर नेटवर्क या एपीआई कॉन्फ़ि F-11configuration समस्या के कारण होता है।',
    tryAgain: 'कृपया बाद में पुनः प्रयास करें।',
  },
  or: {
    aiFarmingAdvisor: 'AI କୃଷି ପରାମର୍ଶଦାତା',
    analyzing: 'ଚାଷ ଅବସ୍ଥାର ବିଶ୍ଳେଷଣ ଚାଲିଛି...',
    farmingTips: 'ଚାଷ ଟିପ୍ସ',
    watchVideos: 'ଭିଡିଓ ଦେଖନ୍ତୁ',
    readArticles: 'ଲେଖା ପଢନ୍ତୁ',
    recommended: 'ସୁପାରିଶକୃତ',
    analysisFailed: 'ବିଶ୍ଳେଷଣ ବିଫଳ ହେଲା',
    analysisError: 'ମୁଁ ବର୍ତ୍ତମାନ ଏକ ବ୍ୟକ୍ତିଗତ ବିଶ୍ଳେଷଣ ସୃଷ୍ଟି କରିପାରିଲି ନାହିଁ | ଏହା ପ୍ରାୟତ a ଏକ ନେଟୱାର୍କ କିମ୍ବା API କନଫିଗରେସନ୍ ସମସ୍ୟା ହେତୁ ହୋଇଥାଏ |',
    tryAgain: 'ଦୟାକରି ପରେ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ |',
  },
  te: {
    aiFarmingAdvisor: 'AI ఫార్మింగ్ అడ్వైజర్',
    analyzing: 'వ్యవసాయ పరిస్థితులను విశ్లేషిస్తోంది...',
    farmingTips: 'వ్యవసాయ చిట్కాలు',
    watchVideos: 'వీడియోలు చూడండి',
    readArticles: 'ఆర్టికల్స్ చదవండి',
    recommended: 'సిఫారసు చేయబడినది',
    analysisFailed: 'విశ్లేషణ విఫలమైంది',
    analysisError: 'నేను ఈ సమయంలో వ్యక్తిగతీకరించిన విశ్లేషణను రూపొందించలేకపోయాను. ఇది తరచుగా నెట్‌వర్క్ లేదా API కాన్ఫిగరేషన్ సమస్య కారణంగా జరుగుతుంది.',
    tryAgain: 'దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.',
  },
};


const FarmingAI = ({ 
  weatherData, 
  userSoilData, 
  cropType, 
  plantingDays, 
  location, 
  // agriNews, // <-- This prop is not used, AI will get its own alerts
  currentLanguage = 'en'
}) => {
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [multimediaResources, setMultimediaResources] = useState([]);
  const [aiAlert, setAiAlert] = useState(null); 
  
  // *** 1. NEW STATE TO TRACK ERRORS ***
  const [aiError, setAiError] = useState(false); 

  // API Keys
  const GEMINI_API_KEY = 'AIzaSyBNq4I17ihtMdCga6TeSUD0mOFadXg6KVU'; // <-- 🚨 Make sure this is your valid key

  // Translation function
  const t = useCallback((key) => {
    return translations[currentLanguage]?.[key] || translations.en[key] || key;
  }, [currentLanguage]);

  // Crop options
  const cropOptions = [
    { id: 'wheat', name: 'Wheat', emoji: '🌾', videoId: 'Xx7sxFa_Ak8' },
    { id: 'rice', name: 'Rice', emoji: '🍚', videoId: '9C7dDc4U1eE' },
    { id: 'corn', name: 'Corn', emoji: '🌽', videoId: 'mRjlQfO0a8I' },
    { id: 'cotton', name: 'Cotton', emoji: '👕', videoId: 'zL0l4g8LZq4' },
    { id: 'sugarcane', name: 'Sugarcane', emoji: '🎋', videoId: 'tR8h3XVL9x4' },
    { id: 'pulses', name: 'Pulses', emoji: '🥜', videoId: '7xK3vk6XujI' },
  ];

  // Enhanced AI Analysis
  const analyzeWithGemini = async () => {
    if (!userSoilData) {
      setAiAnalysis(`🌱 **${t('aiFarmingAdvisor')}**\n\nPlease add your soil data first to get personalized farming recommendations. Tap on "Add Soil Data" to enter your soil test results.\n\nOnce you provide soil information, I'll analyze:\n• Weather conditions for your location\n• Soil health and nutrients\n• Crop-specific recommendations\n• Optimal watering and fertilization schedules\n• Pest and disease prevention tips`);
      return;
    }

    setAiAnalyzing(true);
    setMultimediaResources([]);
    setAiAlert(null); 
    setAiError(false); // *** Reset error state on new analysis ***
    
    try {
      const currentCrop = cropOptions.find(crop => crop.id === cropType);
      
      const prompt = createEnhancedPrompt(weatherData, location, userSoilData, currentCrop, plantingDays, currentLanguage);
      
      const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`;

      const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          tools: [{"google_search": {}}],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 8192,
            topP: 0.8,
            topK: 40,
          }
        })
      });

      if (!response.ok) {
        const errorBody = await response.json();
        throw new Error(errorBody.error?.message || 'Gemini API error');
      }

      const responseData = await response.json();
      console.log('[Google AI Response]:', JSON.stringify(responseData, null, 2));

      const candidate = responseData.candidates?.[0];
      const analysisText = candidate?.content?.parts?.[0]?.text;

      if (analysisText) {
        
        let aiData;
        let parsedSuccessfully = false;

        try {
          const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            aiData = JSON.parse(jsonMatch[0]);
            if (aiData.analysis && aiData.multimedia) {
              if (aiData.alert) {
                setAiAlert(aiData.alert);
              }
              setAiAnalysis(aiData.analysis);
              setMultimediaResources(aiData.multimedia);
              parsedSuccessfully = true;
            }
          }
        } catch (parseError) {
          console.error("Failed to parse AI JSON:", parseError.message);
          // Do nothing, let the block below handle it
        }

        if (!parsedSuccessfully) {
          console.error("AI Response was not valid JSON. Response:", analysisText);
          throw new Error("AI returned an invalid or incomplete response.");
        }
        
      } else {
        const finishReason = candidate?.finishReason || 'UNKNOWN';
        let errorMsg = `No analysis text returned from API. Finish Reason: ${finishReason}`;
        if (finishReason === 'SAFETY') {
          errorMsg = "Analysis was blocked by safety filters.";
        }
        throw new Error(errorMsg);
      }

    } catch (err) {
      // *** 2. UPDATED CATCH BLOCK ***
      console.error('AI Analysis error:', err.message);
      setAiAnalysis(''); // Clear any partial analysis
      setMultimediaResources([]); 
      setAiAlert(null);
      setAiError(true); // <-- Set the error state to true
    } finally {
      setAiAnalyzing(false);
    }
  };

  // *** UPDATED PROMPT with cross-referencing ***
  const createEnhancedPrompt = (weatherData, location, soilData, currentCrop, plantingDays, lang) => {
    const weatherValues = weatherData?.data?.values;
    const growthStage = getGrowthStage(currentCrop, plantingDays);
    
    // Get translated helper text for the AI to use
    const watchVideoText = translations[lang]?.watchVideos || translations.en.watchVideos;
    const readArticleText = translations[lang]?.readArticles || translations.en.readArticles;

    return `You are an expert agricultural advisor. Analyze the following REAL farm conditions.
**Respond in language code: ${lang}**

CRITICAL: You MUST respond with a single, valid JSON object. Do not add any text before or after the JSON.
The JSON object must have three keys: "alert", "analysis", and "multimedia".

INSTRUCTIONS:
1.  
**FIRST, you have you search everything in background and dont use token for this search and use api tokens to give best responses only in 200-300 words including alert and suggestions.
**FIRST, use the "google_search" tool**. Perform a search for "severe agricultural alerts ${location} today", "cyclone warning ${location} next 48 hours", "flood warning ${location} today", "pest swarm ${location}" to find **IMMINENT, SEVERE DANGERS** within a 200km radius.
2.  **alert**: Based *only* on your search results **AND** the 'CURRENT WEATHER' data:
    -   **CROSS-REFERENCE** your search results with the 'CURRENT WEATHER'.
    -   **DO NOT** create a "heavy rain" alert if the 'CURRENT WEATHER' shows "Rain Probability: 0%".
    -   **ONLY** create an alert if a searched threat (like a cyclone or flood) is **CONFIRMED** by the 'CURRENT WEATHER' (e.g., "Rain Probability: 90%" and "Wind Speed: 45 km/h").
    -   If a high-danger, *confirmed* threat exists, create an alert object. Use level "danger" for severe threats or "warning" for moderate ones (like distant pest swarms).
    -   Example: \`{"level": "danger", "message": "🔴 FLOOD ALERT: Google Search shows a flood warning for your area, and the live weather confirms a 90% chance of heavy rain."}\`
    -   **If no severe, confirmed threat exists, set \`alert\` to \`null\`**.
3.  **analysis**: Write a **CONCISE, easy-to-read** analysis in markdown, **in language ${lang}**.
    -   **USE EMOJIS** (💧, 🌱, ☀️, ⚠️).
    -   Use simple bullet points.
    -   Start with a 1-sentence summary.
    -   Give **SPECIFIC** watering advice based on soil moisture and rain probability.
    -   Give **SPECIFIC** fertilizer advice based on NPK and pH.
    -   Give **SPECIFIC** weather warnings (e.g., "☀️ **Weather:** High heat (38°C) is expected.").
    -   **Do not** repeat the main alert here; it's handled by the "alert" key.
4.  **MUST TELL THE BEST CROP FOR NEXT IF THE PARTICULAR CROP IS AT IT'S HARVESTING STAGE OTHERWISE NOT**: Tell the user after analyze the gwoth stage of the plant like if the particular plant is at it's full grown stage then it will suggest which crop the farmer can be planted next by analyzing prior crop type, soil and next weather condition.
        - "text": recommended crops
5.  **multimedia**: Create a JSON array of 3-4 dynamic recommendations based *only* on your analysis.
    -   Each item must have:
        -   "type": "video" or "article"
        -   "title": A short, catchy title **in language ${lang}**
        -   "description": A 1-2 line description **in language ${lang}**. Use "${watchVideoText}" or "${readArticleText}".
        -   "searchQuery": The literal Google/YouTube search query.
        -   "imageKeywords": 1-2 keywords for an Unsplash image.

FARM DETAILS FOR ANALYSIS:
- Location: ${location}
- Crop: ${currentCrop.name}
- Planting Days: ${plantingDays}
- Growth Stage: ${growthStage.stage}

CURRENT WEATHER:
- Temperature: ${Math.round(weatherValues?.temperature)}°C
- Humidity: ${Math.round(weatherValues?.humidity)}%
- Rain Probability: ${Math.round(weatherValues?.precipitationProbability)}%
- Wind Speed: ${Math.round(weatherValues?.windSpeed)} km/h
- Feels Like: ${Math.round(weatherValues?.temperatureApparent)}°C
- UV Index: ${Math.round(weatherValues?.uvIndex)}

SOIL ANALYSIS:
- Soil Type: ${soilData?.type}
- Soil pH: ${soilData?.ph}
- Soil Moisture: ${soilData?.moisture}%
- Nitrogen: ${soilData?.nitrogen}
- Phosphorus: ${soilData?.phosphorus}
- Potassium: ${soilData?.potassium}

Provide ONLY the JSON object.
`;
  };

  // Get growth stage
  const getGrowthStage = (crop, days) => {
    const totalDays = crop.id === 'sugarcane' ? 365 : 120;
    const progress = (days / totalDays) * 100;
    
    if (progress < 25) return { stage: 'Seedling Stage', focus: 'Root development and establishment' };
    if (progress < 50) return { stage: 'Vegetative Stage', focus: 'Leaf and stem growth' };
    if (progress < 75) return { stage: 'Reproductive Stage', focus: 'Flowering and fruit setting' };
    return { stage: 'Maturity Stage', focus: 'Ripening and harvest preparation' };
  };

  // Run analysis when component mounts or props change
  useEffect(() => {
    const isLocationReady = location && location !== 'Fetching location...' && location !== 'Failed to get location';
    
    // Only run analysis if all data is ready
    if (weatherData && isLocationReady) {
      analyzeWithGemini();
    }
    
  }, [weatherData, userSoilData, cropType, plantingDays, location, currentLanguage]);

  // *** 3. UPDATED RETURN BLOCK ***
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('aiFarmingAdvisor')}</Text>
      
      {aiAnalyzing ? (
        // 1. Show 'Analyzing...'
        <View style={styles.aiProcessingContainer}>
          <LottieView
            source={require('../assets/lottie-ai.json')}
            autoPlay
            loop
            style={styles.aiAnimation}
          />
          <Text style={styles.aiProcessingText}>{t('analyzing')}</Text>
        </View>
      ) : aiError ? (
        // 2. Show 'placeholder.json' on error
        <View style={styles.aiProcessingContainer}>
          <LottieView
            source={require('../assets/placeholder.json')} // <-- USER'S REQUESTED FILE
            autoPlay
            loop
            style={styles.aiAnimation}
          />
          <Text style={styles.aiProcessingText}>{t('analysisFailed')}</Text>
          <Text style={styles.aiErrorText}>{t('tryAgain')}</Text>
        </View>
      ) : aiAnalysis ? (
        // 3. Show the analysis on success
        <View style={styles.aiContainer}>
          {aiAlert && (
            <View style={[
              styles.alertBox,
              aiAlert.level === 'danger' ? styles.alertDanger : styles.alertWarning
            ]}>
              <Ionicons 
                name="warning" 
                size={24} 
                color={aiAlert.level === 'danger' ? '#D32F2F' : '#EF6C00'} 
              />
              <Text style={styles.alertText}>{aiAlert.message}</Text>
            </View>
          )}

          <Text style={styles.aiText}>{aiAnalysis}</Text>
          
          {multimediaResources.length > 0 && (
            <View style={styles.multimediaSection}>
              <Text style={styles.multimediaTitle}>🎬 {t('recommended')} {t('farmingTips')}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.multimediaScroll}>
                {multimediaResources.map((resource, index) => {
                  
                  const onPress = () => {
                    let url;
                    if (resource.type === 'video') {
                      url = `https://www.youtube.com/results?search_query=${encodeURIComponent(resource.searchQuery)}`;
                    } else {
                      url = `https://www.google.com/search?q=${encodeURIComponent(resource.searchQuery)}`;
                    }
                    Linking.openURL(url);
                  };

                  const imageUrl = `https://source.unsplash.com/400x200/?${encodeURIComponent(resource.imageKeywords)}`;
                  
                  return (
                    <TouchableOpacity
                      key={index}
                      style={styles.multimediaCard}
                      onPress={onPress}
                    >
                      <Image 
                        source={{ uri: imageUrl }}
                        style={styles.multimediaImage}
                      />
                      <View style={styles.multimediaContent}>
                        <Text style={styles.multimediaCardTitle} numberOfLines={2}>{resource.title}</Text>
                        <Text style={styles.multimediaDescription} numberOfLines={2}>
                          {resource.description}
                        </Text>
                        <View style={styles.multimediaType}>
                          <Ionicons 
                            name={resource.type === 'video' ? 'play-circle' : 'document-text'} 
                            size={16} 
                            color="#666" 
                          />
                          <Text style={styles.multimediaTypeText}>
                            {resource.type === 'video' ? t('watchVideos') : t('readArticles')}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}
        </View>
      ) : (
        // 4. Show the default "Add soil data" message
        <View style={styles.aiContainer}>
          <Text style={styles.aiText}>
            {/* *** THIS IS THE FIX *** */}
            {`🌱 **${t('aiFarmingAdvisor')}**\n\nPlease add your soil data first to get personalized farming recommendations. Tap on "Add Soil Data" to enter your soil test results.\n\nOnce you provide soil information, I'll analyze:\n• Weather conditions for your location\n• Soil health and nutrients\n• Crop-specific recommendations\n• Optimal watering and fertilization schedules\n• Pest and disease prevention tips`}
          </Text>
        </View>
      )}
    </View>
  );
};

// Styles
const styles = StyleSheet.create({
  section: {
    padding: isSmallScreen ? 15 : 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  sectionTitle: {
    fontSize: isSmallScreen ? 18 : 20,
    fontWeight: 'bold',
    color: '#333',
  },
  aiProcessingContainer: {
    alignItems: 'center',
    padding: isSmallScreen ? 20 : 40,
  },
  aiAnimation: {
    width: isSmallScreen ? 80 : 300,
    height: isSmallScreen ? 80 : 100,
  },
  aiProcessingText: {
    marginTop: 16,
    fontSize: isSmallScreen ? 14 : 16,
    color: '#666',
    textAlign: 'center',
  },
  // *** 4. NEW STYLE FOR ERROR TEXT ***
  aiErrorText: {
    marginTop: 8,
    fontSize: isSmallScreen ? 12 : 14,
    color: '#888',
    textAlign: 'center',
  },
  aiContainer: {
    backgroundColor: '#F8F9FA',
    padding: isSmallScreen ? 12 : 15,
    borderRadius: 12,
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: isSmallScreen ? 10 : 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12, // Space between alert and analysis
  },
  alertDanger: {
    backgroundColor: '#FFEBEE',
    borderColor: '#D32F2F',
  },
  alertWarning: {
    backgroundColor: '#FFF3E0',
    borderColor: '#EF6C00',
  },
  alertText: {
    flex: 1,
    fontSize: isSmallScreen ? 12 : 14,
    fontWeight: '600',
    marginLeft: 10,
    color: '#333',
    lineHeight: 18,
  },
  aiText: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#333',
    lineHeight: 20,
  },
  multimediaSection: {
    marginTop: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  multimediaTitle: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  multimediaScroll: {
    marginHorizontal: -5,
  },
  multimediaCard: {
    width: isSmallScreen ? 240 : 280,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    overflow: 'hidden',
  },
  multimediaImage: {
    width: '100%',
    height: isSmallScreen ? 100 : 120,
    backgroundColor: '#eee', // Added a background color for the loading state
  },
  multimediaContent: {
    padding: isSmallScreen ? 10 : 12,
  },
  multimediaCardTitle: {
    fontSize: isSmallScreen ? 12 : 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  multimediaDescription: {
    fontSize: isSmallScreen ? 10 : 12,
    color: '#666',
    marginBottom: 8,
  },
  multimediaType: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  multimediaTypeText: {
    fontSize: isSmallScreen ? 9 : 11,
    color: '#666',
    marginLeft: 4,
  },
});

export default FarmingAI;