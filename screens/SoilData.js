import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Alert,
  TextInput,
  Dimensions,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: screenWidth } = Dimensions.get('window');
const isSmallScreen = screenWidth < 375;

// Cleaned up translations keeping only what's needed for manual entry
const translations = {
  en: {
    soilTestResults: 'Soil Test Results',
    save: 'Save',
    cancel: 'Cancel',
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
    requiredFields: 'Required fields',
    dataSaved: 'Soil data saved successfully!',
    incompleteData: 'Please enter both moisture percentage and pH level',
  },
  hi: {
    soilTestResults: 'मिट्टी परीक्षण परिणाम',
    save: 'सहेजें',
    cancel: 'रद्द करें',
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
    requiredFields: 'आवश्यक फ़ील्ड',
    dataSaved: 'मिट्टी डेटा सफलतापूर्वक सहेजा गया!',
    incompleteData: 'कृपया नमी प्रतिशत और पीएच स्तर दोनों दर्ज करें',
  },
  or: {
    soilTestResults: 'ମୃତ୍ତିକା ପରୀକ୍ଷା ଫଳାଫଳ',
    save: 'ସଂରକ୍ଷଣ କରନ୍ତୁ',
    cancel: 'ବାତିଲ୍ କରନ୍ତୁ',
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
    requiredFields: 'ଆବଶ୍ୟକ କ୍ଷେତ୍ରଗୁଡିକ',
    dataSaved: 'ମୃତ୍ତିକା ତଥ୍ୟ ସଫଳତାର ସହିତ ସଂରକ୍ଷିତ ହେଲା!',
    incompleteData: 'ଦୟାକରି ଆର୍ଦ୍ରତା ପ୍ରତିଶତ ଏବଂ pH ସ୍ତର ଉଭୟ ପ୍ରବେଶ କରନ୍ତୁ',
  },
  te: {
    soilTestResults: 'నేల పరీక్ష ఫలితాలు',
    save: 'సేవ్ చేయండి',
    cancel: 'రద్దు చేయండి',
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
    requiredFields: 'అవసరమైన ఫీల్డ్లు',
    dataSaved: 'నేల డేటా విజయవంతంగా సేవ్ చేయబడింది!',
    incompleteData: 'దయచేసి ఆర్ద్రత శాతం మరియు pH స్థాయి రెండింటినీ నమోదు చేయండి',
  },
};

const SoilData = ({ route, navigation }) => {
  const { soilData: existingSoilData, onSave } = route.params || {};
  
  const [error, setError] = useState('');
  const [currentLanguage, setCurrentLanguage] = useState('en');

  // Soil input state
  const [soilInput, setSoilInput] = useState({
    moisture: existingSoilData?.moisture?.toString() || '',
    ph: existingSoilData?.ph?.toString() || '',
    nitrogen: existingSoilData?.nitrogen || 'Medium',
    phosphorus: existingSoilData?.phosphorus || 'Medium',
    potassium: existingSoilData?.potassium || 'Medium',
    soilType: existingSoilData?.type || 'Loamy'
  });

  // Translation function
  const t = useCallback((key) => {
    return translations[currentLanguage]?.[key] || translations.en[key] || key;
  }, [currentLanguage]);

  // Soil types for selection
  const soilTypes = [
    { id: 'loamy', name: t('loamy') },
    { id: 'clay', name: t('clay') },
    { id: 'sandy', name: t('sandy') },
    { id: 'alluvial', name: t('alluvial') },
    { id: 'black', name: t('black') },
  ];

  // Nutrient levels
  const nutrientLevels = [
    { id: 'low', name: t('low') },
    { id: 'medium', name: t('medium') },
    { id: 'high', name: t('high') },
  ];

  // Simple error handler
  const handleError = useCallback((message) => {
    setError(message);
    setTimeout(() => {
      setError('');
    }, 5000);
  }, []);

  // Load language preference
  useEffect(() => {
    const loadLanguagePreference = async () => {
      try {
        const savedLanguage = await AsyncStorage.getItem('userLanguage') || 'en';
        setCurrentLanguage(savedLanguage);
      } catch (error) {
        console.error('Error loading language preference:', error);
      }
    };
    
    loadLanguagePreference();
  }, []);

  // Save user soil data
  const saveUserSoilData = async () => {
    if (!soilInput.moisture || !soilInput.ph) {
      handleError(t('incompleteData'));
      return;
    }

    const newSoilData = {
      type: soilInput.soilType,
      moisture: parseInt(soilInput.moisture),
      ph: parseFloat(soilInput.ph),
      nitrogen: soilInput.nitrogen,
      phosphorus: soilInput.phosphorus,
      potassium: soilInput.potassium,
      source: 'user_input',
      timestamp: new Date().toISOString()
    };
    
    try {
      // Save to async storage
      await AsyncStorage.setItem('userSoilData', JSON.stringify(newSoilData));
      
      // Call the onSave callback if provided
      if (onSave) {
        onSave(newSoilData);
      }
      
      Alert.alert(t('dataSaved'), t('dataSaved'));
      navigation.goBack();
    } catch (error) {
      console.error(error);
      handleError('Failed to save soil data');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      {/* <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('soilTestResults')}</Text>
        <View style={styles.headerPlaceholder} />
      </View> */}

      {/* Error Message */}
      {error ? (
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons name="alert-circle" size={24} color="#D32F2F" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={() => setError('')}>
            <Ionicons name="close" size={20} color="#D32F2F" />
          </TouchableOpacity>
        </View>
      ) : null}

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.manualSection}>
          <Text style={styles.manualTitle}>{t('enterSoilData')}</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('soilType')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.soilTypeScroll}>
              {soilTypes.map((type) => (
                <TouchableOpacity
                  key={type.id}
                  style={[
                    styles.soilTypeButton,
                    soilInput.soilType === type.name && styles.soilTypeButtonActive
                  ]}
                  onPress={() => setSoilInput({...soilInput, soilType: type.name})}
                >
                  <Text style={[
                    styles.soilTypeText,
                    soilInput.soilType === type.name && styles.soilTypeTextActive
                  ]}>
                    {type.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>{t('phLevel')} *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="6.5"
                keyboardType="decimal-pad"
                value={soilInput.ph}
                onChangeText={(text) => setSoilInput({...soilInput, ph: text})}
              />
            </View>
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>{t('moisturePercentage')} *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="42"
                keyboardType="numeric"
                value={soilInput.moisture}
                onChangeText={(text) => setSoilInput({...soilInput, moisture: text})}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('nitrogenLevel')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.nutrientScroll}>
              {nutrientLevels.map((level) => (
                <TouchableOpacity
                  key={level.id}
                  style={[
                    styles.nutrientButton,
                    soilInput.nitrogen === level.name && styles.nutrientButtonActive
                  ]}
                  onPress={() => setSoilInput({...soilInput, nitrogen: level.name})}
                >
                  <Text style={[
                    styles.nutrientText,
                    soilInput.nitrogen === level.name && styles.nutrientTextActive
                  ]}>
                    {level.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('phosphorusLevel')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.nutrientScroll}>
              {nutrientLevels.map((level) => (
                <TouchableOpacity
                  key={level.id}
                  style={[
                    styles.nutrientButton,
                    soilInput.phosphorus === level.name && styles.nutrientButtonActive
                  ]}
                  onPress={() => setSoilInput({...soilInput, phosphorus: level.name})}
                >
                  <Text style={[
                    styles.nutrientText,
                    soilInput.phosphorus === level.name && styles.nutrientTextActive
                  ]}>
                    {level.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('potassiumLevel')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.nutrientScroll}>
              {nutrientLevels.map((level) => (
                <TouchableOpacity
                  key={level.id}
                  style={[
                    styles.nutrientButton,
                    soilInput.potassium === level.name && styles.nutrientButtonActive
                  ]}
                  onPress={() => setSoilInput({...soilInput, potassium: level.name})}
                >
                  <Text style={[
                    styles.nutrientText,
                    soilInput.potassium === level.name && styles.nutrientTextActive
                  ]}>
                    {level.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <Text style={styles.requiredNote}>* {t('requiredFields')}</Text>

          <View style={styles.soilInputActions}>
            <TouchableOpacity 
              style={[styles.soilButton, styles.cancelButton]}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelButtonText}>{t('cancel')}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.soilButton, styles.saveButton]}
              onPress={saveUserSoilData}
            >
              <Text style={styles.saveButtonText}>{t('save')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 50,
    justifyContent: 'space-between',
    paddingHorizontal: isSmallScreen ? 15 : 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: isSmallScreen ? 15 : 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    flex: 1,
    marginHorizontal: 10,
  },
  headerPlaceholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: isSmallScreen ? 15 : 20,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    padding: isSmallScreen ? 12 : 15,
    margin: isSmallScreen ? 15 : 20,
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
    marginRight: 10,
  },

  // Manual Section
  manualSection: {
    flex: 1,
  },
  manualTitle: {
    fontSize: isSmallScreen ? 18 : 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: isSmallScreen ? 22 : 28,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: isSmallScreen ? 20 : 25,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: isSmallScreen ? 20 : 25,
  },
  inputHalf: {
    width: '48%',
  },
  inputLabel: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  textInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: isSmallScreen ? 12 : 14,
    fontSize: isSmallScreen ? 15 : 17,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  soilTypeScroll: {
    marginHorizontal: -5,
  },
  soilTypeButton: {
    paddingHorizontal: isSmallScreen ? 16 : 18,
    paddingVertical: isSmallScreen ? 10 : 12,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  soilTypeButtonActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  soilTypeText: {
    fontSize: isSmallScreen ? 13 : 15,
    color: '#666',
    fontWeight: '500',
  },
  soilTypeTextActive: {
    color: '#FFFFFF',
  },
  nutrientScroll: {
    marginHorizontal: -5,
  },
  nutrientButton: {
    paddingHorizontal: isSmallScreen ? 16 : 18,
    paddingVertical: isSmallScreen ? 10 : 12,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  nutrientButtonActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  nutrientText: {
    fontSize: isSmallScreen ? 13 : 15,
    color: '#666',
    fontWeight: '500',
  },
  nutrientTextActive: {
    color: '#FFFFFF',
  },
  requiredNote: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 12,
    textAlign: 'center',
  },
  soilInputActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: isSmallScreen ? 28 : 35,
  },
  soilButton: {
    flex: 1,
    paddingVertical: isSmallScreen ? 14 : 16,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
    fontSize: isSmallScreen ? 15 : 17,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: isSmallScreen ? 15 : 17,
  },
});

export default SoilData;