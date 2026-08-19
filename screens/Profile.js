// screens/Profile.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Image,
  Alert,
  Dimensions,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import { supabase } from '../supabase';

const { width: screenWidth } = Dimensions.get('window');

// Enhanced multilingual translations for profile
const translations = {
  en: {
    profile: 'Profile',
    language: 'Language',
    chooseLanguage: 'Choose Your Language',
    english: 'English',
    hindi: 'Hindi',
    odia: 'Odia',
    telugu: 'Telugu',
    tamil: 'Tamil',
    currentLanguage: 'Current Language',
    languageDescription: 'Select your preferred language for the app',
    languageUpdated: 'Language Updated',
    languageUpdateMessage: 'App language has been changed successfully!',
    appInfo: 'App Information',
    appVersion: 'App Version',
    lastUpdated: 'Last Updated',
    developer: 'Developer',
    appFeatures: 'App Features',
    weatherAnalysis: 'Weather Analysis',
    aiAdvisor: 'AI Advisor',
    cropHealth: 'Crop Health',
    agriNews: 'Agri News',
    logout: 'Logout',
    logoutConfirm: 'Are you sure you want to logout?',
    logoutMessage: 'You will need to login again to access your account',
    cancel: 'Cancel',
    logoutSuccess: 'Logged out successfully',
    accountInfo: 'Account Information',
    phoneNumber: 'Phone Number',
    memberSince: 'Member Since',
    farmStats: 'Farm Statistics',
    cropsTracked: 'Crops Tracked',
    activeCrop: 'Active Crop',
    soilReports: 'Soil Reports',
    notifications: 'Notifications',
    viewNotifications: 'View Alerts',
    noNotifications: 'No unread notifications',
    refresh: 'Refresh',
  },
  hi: {
    profile: 'प्रोफाइल',
    language: 'भाषा',
    chooseLanguage: 'अपनी भाषा चुनें',
    english: 'अंग्रेज़ी',
    hindi: 'हिन्दी',
    odia: 'ओड़िया',
    telugu: 'तेलुगु',
    tamil: 'तमिल',
    currentLanguage: 'वर्तमान भाषा',
    languageDescription: 'ऐप के लिए अपनी पसंदीदा भाषा चुनें',
    languageUpdated: 'भाषा अपडेट की गई',
    languageUpdateMessage: 'ऐप की भाषा सफलतापूर्वक बदल दी गई है!',
    appInfo: 'ऐप जानकारी',
    appVersion: 'ऐप संस्करण',
    lastUpdated: 'अंतिम अपडेट',
    developer: 'डेवलपर',
    appFeatures: 'ऐप सुविधाएँ',
    weatherAnalysis: 'मौसम विश्लेषण',
    aiAdvisor: 'एआई सलाहकार',
    cropHealth: 'फसल स्वास्थ्य',
    agriNews: 'कृषि समाचार',
    logout: 'लॉगआउट',
    logoutConfirm: 'क्या आप लॉगआउट करना चाहते हैं?',
    logoutMessage: 'अपने खाते तक पहुंचने के लिए आपको फिर से लॉगिन करना होगा',
    cancel: 'रद्द करें',
    logoutSuccess: 'सफलतापूर्वक लॉगआउट किया गया',
    accountInfo: 'खाता जानकारी',
    phoneNumber: 'फोन नंबर',
    memberSince: 'सदस्यता से',
    farmStats: 'फार्म आंकड़े',
    cropsTracked: 'ट्रैक की गई फसलें',
    activeCrop: 'सक्रिय फसल',
    soilReports: 'मिट्टी रिपोर्ट',
    notifications: 'सूचनाएं',
    viewNotifications: 'सूचनाएं देखें',
    noNotifications: 'कोई नई सूचना नहीं',
    refresh: 'ताज़ा करें',
  },
  te: {
    profile: 'ప్రొఫైల్',
    language: 'భాష',
    chooseLanguage: 'మీ భాషను ఎంచుకోండి',
    english: 'ఆంగ్లం',
    hindi: 'హిందీ',
    odia: 'ఒడియా',
    telugu: 'తెలుగు',
    tamil: 'తమిళం',
    currentLanguage: 'ప్రస్తుత భాష',
    languageDescription: 'యాప్ కోసం మీకు ఇష్టమైన భాషను ఎంచుకోండి',
    languageUpdated: 'భాష నవీకరించబడింది',
    languageUpdateMessage: 'యాప్ భాష విజయవంతంగా మార్చబడింది!',
    appInfo: 'యాప్ సమాచారం',
    appVersion: 'యాప్ వెర్షన్',
    lastUpdated: 'చివరి నవీకరణ',
    developer: 'డెవలపర్',
    appFeatures: 'యాప్ లక్షణాలు',
    weatherAnalysis: 'వాతావరణ విశ్లేషణ',
    aiAdvisor: 'AI సలహాదారు',
    cropHealth: 'పంట ఆరోగ్యం',
    agriNews: 'వ్యవసాయ వార్తలు',
    logout: 'లాగౌట్',
    logoutConfirm: 'మీరు లాగౌట్ చేయాలనుకుంటున్నారా?',
    logoutMessage: 'మీ ఖాతాను యాక్సెస్ చేయడానికి మీరు మళ్లీ లాగిన్ చేయాలి',
    cancel: 'రద్దు చేయండి',
    logoutSuccess: 'విజయవంతంగా లాగౌట్ చేయబడింది',
    accountInfo: 'ఖాతా సమాచారం',
    phoneNumber: 'ఫోన్ నంబర్',
    memberSince: 'సభ్యత్వం నుండి',
    farmStats: 'ఫార్మ్ గణాంకాలు',
    cropsTracked: 'ట్రాక్ చేసిన పంటలు',
    activeCrop: 'యాక్టివ్ పంట',
    soilReports: 'నేల నివేదికలు',
    notifications: 'నోటిఫికేషన్లు',
    viewNotifications: 'నోటిఫికేషన్లను వీక్షించండి',
    noNotifications: 'చదవని నోటిఫికేషన్లు లేవు',
    refresh: 'రిఫ్రెష్ చేయండి',
  },
  or: {
    profile: 'ପ୍ରୋଫାଇଲ୍',
    language: 'ଭାଷା',
    chooseLanguage: 'ଆପଣଙ୍କର ଭାଷା ବାଛନ୍ତୁ',
    english: 'ଇଂରାଜୀ',
    hindi: 'ହିନ୍ଦୀ',
    odia: 'ଓଡ଼ିଆ',
    telugu: 'ତେଲୁଗୁ',
    tamil: 'ତାମିଲ୍',
    currentLanguage: 'ବର୍ତ୍ତମାନର ଭାଷା',
    languageDescription: 'ଆପ୍ ପାଇଁ ଆପଣଙ୍କର ପସନ୍ଦର ଭାଷା ବାଛନ୍ତୁ',
    languageUpdated: 'ଭାଷା ଅପଡେଟ୍ ହୋଇଛି',
    languageUpdateMessage: 'ଆପ୍ ଭାଷା ସଫଳତାର ସହିତ ବଦଳାଯାଇଛି!',
    appInfo: 'ଆପ୍ ସୂଚନା',
    appVersion: 'ଆପ୍ ସଂସ୍କରଣ',
    lastUpdated: 'ଶେଷ ଅପଡେଟ୍',
    developer: 'ଡେଭଲପର୍',
    appFeatures: 'ଆପ୍ ବିଶେଷତା',
    weatherAnalysis: 'ମୌସୁମୀ ବିଶ୍ଳେଷଣ',
    aiAdvisor: 'AI ପରାମର୍ଶଦାତା',
    cropHealth: 'ଫସଲ ସ୍ୱାସ୍ଥ୍ୟ',
    agriNews: 'କୃଷି ସମ୍ବାଦ',
    logout: 'ଲଗଆଉଟ୍',
    logoutConfirm: 'ଆପଣ ଲଗଆଉଟ୍ କରିବାକୁ ଚାହୁଁଛନ୍ତି କି?',
    logoutMessage: 'ଆପଣଙ୍କ ଖାତାକୁ ପ୍ରବେଶ କରିବାକୁ ଆପଣଙ୍କୁ ପୁନର୍ବାର ଲଗିନ୍ କରିବାକୁ ପଡିବ',
    cancel: 'ବାତିଲ୍ କରନ୍ତୁ',
    logoutSuccess: 'ସଫଳତାର ସହିତ ଲଗଆଉଟ୍ ହୋଇଛି',
    accountInfo: 'ଖାତା ସୂଚନା',
    phoneNumber: 'ଫୋନ୍ ନମ୍ବର',
    memberSince: 'ସଦସ୍ୟତା ଠାରୁ',
    farmStats: 'ଫାର୍ମ ପରିସଂଖ୍ୟାନ',
    cropsTracked: 'ଟ୍ରାକ୍ କରାଯାଇଥିବା ଫସଲ',
    activeCrop: 'ସକ୍ରିୟ ଫସଲ',
    soilReports: 'ମୃତ୍ତିକା ରିପୋର୍ଟ',
    notifications: 'ସୂଚନା',
    viewNotifications: 'ସୂଚନା ଦେଖନ୍ତୁ',
    noNotifications: 'କୌଣସି ଅପଠିତ ସୂଚନା ନାହିଁ',
    refresh: 'ରିଫ୍ରେସ୍ କରନ୍ତୁ',
  }
};

const ProfileScreen = ({ navigation }) => {
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [profileImage, setProfileImage] = useState(null);
  const [userData, setUserData] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [userCrop, setUserCrop] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    cropsTracked: 0,
    activeCrop: 'None',
    soilReports: 0,
    unreadNotifications: 0,
  });
  
  const isFocused = useIsFocused();

  // Language options
  const languageOptions = [
    { id: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
    { id: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
    { id: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', flag: '🇮🇳' },
    { id: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
  ];

  // Translation function
  const t = (key) => {
    return translations[currentLanguage]?.[key] || translations.en[key] || key;
  };

  // Load user data from Supabase
  useEffect(() => {
    if (isFocused) {
      loadUserData();
      loadLanguagePreference();
    }
  }, [isFocused]);

  const loadUserData = async () => {
    setLoading(true);
    try {
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError) throw userError;
      
      if (user) {
        setUserData(user);
        
        // Get user profile
        const { data: profile, error: profileError } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('user_id', user.id)
          .single();
        
        if (!profileError && profile) {
          setUserProfile(profile);
        }
        
        // Get user's current crop
        const { data: crop, error: cropError } = await supabase
          .from('user_crops')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();
        
        if (!cropError && crop) {
          setUserCrop(crop);
          setStats(prev => ({ 
            ...prev, 
            cropsTracked: 1, 
            activeCrop: crop.crop_name 
          }));
        }
        
        // Get unread notifications count
        const { data: notifs, error: notifError } = await supabase
          .from('notifications')
          .select('id')
          .eq('user_id', user.id)
          .eq('is_read', false);
        
        if (!notifError && notifs) {
          setStats(prev => ({ 
            ...prev, 
            unreadNotifications: notifs.length 
          }));
          setNotifications(notifs);
        }
        
        // Get soil reports count
        const soilData = await AsyncStorage.getItem('userSoilData');
        if (soilData) {
          setStats(prev => ({ ...prev, soilReports: 1 }));
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLanguagePreference = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem('userLanguage') || 'en';
      setCurrentLanguage(savedLanguage);
    } catch (error) {
      console.error('Error loading language preference:', error);
    }
  };

  // Handle language change
  const handleLanguageChange = async (language) => {
    setCurrentLanguage(language);
    await AsyncStorage.setItem('userLanguage', language);
    Alert.alert(t('languageUpdated'), t('languageUpdateMessage'));
  };

  // Handle logout
  const handleLogout = async () => {
    Alert.alert(
      t('logout'),
      t('logoutMessage'),
      [
        {
          text: t('cancel'),
          style: 'cancel',
        },
        {
          text: t('logout'),
          style: 'destructive',
          onPress: async () => {
            try {
              await supabase.auth.signOut();
              await AsyncStorage.multiRemove(['userSelectedLocation', 'userSelectedCoords']);
              Alert.alert(t('logoutSuccess'));
              // Navigation will be handled by app.js auth state change
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  // Navigate to notifications
  const goToNotifications = () => {
    navigation.navigate('Notifications');
  };

  const currentLang = languageOptions.find(lang => lang.id === currentLanguage) || languageOptions[0];
  
  // Format phone number
  const formatPhoneNumber = (phone) => {
    if (!phone) return 'Not set';
    if (phone.startsWith('91')) {
      return `+${phone.slice(0, 2)} ${phone.slice(2)}`;
    }
    return phone;
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Main Content */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header with Profile Info */}
        <LinearGradient
          colors={['#4CAF50', '#2E7D32']}
          style={styles.profileHeader}
        >
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.refreshButton}
            onPress={loadUserData}
          >
            <Ionicons name="refresh-outline" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          
          <View style={styles.profileImageContainer}>
            <View style={styles.profileImageWrapper}>
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.profileImage} />
              ) : (
                <View style={styles.profileImagePlaceholder}>
                  <Ionicons name="person" size={50} color="#FFFFFF" />
                </View>
              )}
            </View>
          </View>
          
          <Text style={styles.userName}>
            {userProfile?.full_name || 'Farmers App'}
          </Text>
          <Text style={styles.userEmail}>
            Agricultural Intelligence Platform
          </Text>
          <Text style={styles.userLocation}>
            {formatPhoneNumber(userProfile?.phone_number || userData?.phone || 'India')}
          </Text>
          
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.cropsTracked}</Text>
              <Text style={styles.statLabel}>{t('cropsTracked')}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.activeCrop}</Text>
              <Text style={styles.statLabel}>{t('activeCrop')}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.soilReports}</Text>
              <Text style={styles.statLabel}>{t('soilReports')}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Account Information Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('accountInfo')}</Text>
          
          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <Ionicons name="person-outline" size={20} color="#4CAF50" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Full Name</Text>
                <Text style={styles.infoValue}>
                  {userProfile?.full_name || 'Not set'}
                </Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <Ionicons name="call-outline" size={20} color="#4CAF50" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{t('phoneNumber')}</Text>
                <Text style={styles.infoValue}>
                  {formatPhoneNumber(userProfile?.phone_number || userData?.phone)}
                </Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <Ionicons name="calendar-outline" size={20} color="#4CAF50" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{t('memberSince')}</Text>
                <Text style={styles.infoValue}>
                  {formatDate(userData?.created_at)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Notifications Section */}
        <TouchableOpacity 
          style={styles.section}
          onPress={goToNotifications}
        >
          <View style={styles.notificationHeader}>
            <View style={styles.notificationTitleContainer}>
              <Ionicons name="notifications-outline" size={22} color="#4CAF50" />
              <Text style={styles.sectionTitle}>{t('notifications')}</Text>
            </View>
            {stats.unreadNotifications > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{stats.unreadNotifications}</Text>
              </View>
            )}
          </View>
          <Text style={styles.sectionDescription}>
            {stats.unreadNotifications > 0 
              ? `${stats.unreadNotifications} ${t('noNotifications')}` 
              : t('noNotifications')}
          </Text>
          <View style={styles.viewButton}>
            <Text style={styles.viewButtonText}>{t('viewNotifications')}</Text>
            <Ionicons name="chevron-forward" size={16} color="#4CAF50" />
          </View>
        </TouchableOpacity>

        {/* Language Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('language')}</Text>
          <Text style={styles.sectionDescription}>{t('languageDescription')}</Text>
          
          <View style={styles.languageGrid}>
            {languageOptions.map((lang) => (
              <TouchableOpacity
                key={lang.id}
                style={[
                  styles.languageCard,
                  currentLanguage === lang.id && styles.languageCardActive
                ]}
                onPress={() => handleLanguageChange(lang.id)}
              >
                <View style={styles.languageHeader}>
                  <Text style={styles.languageFlag}>{lang.flag}</Text>
                  <View style={styles.languageBadge}>
                    {currentLanguage === lang.id && (
                      <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                    )}
                  </View>
                </View>
                
                <Text style={styles.languageName}>{lang.name}</Text>
                <Text style={styles.languageNativeName}>{lang.nativeName}</Text>
                
                {currentLanguage === lang.id && (
                  <View style={styles.activeIndicator}>
                    <Text style={styles.activeText}>Selected</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* App Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('appInfo')}</Text>
          
          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <Ionicons name="phone-portrait-outline" size={20} color="#666" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{t('appVersion')}</Text>
                <Text style={styles.infoValue}>2.0.0</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <Ionicons name="calendar-outline" size={20} color="#666" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{t('lastUpdated')}</Text>
                <Text style={styles.infoValue}>April 2024</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <Ionicons name="business-outline" size={20} color="#666" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{t('developer')}</Text>
                <Text style={styles.infoValue}>FarmTech Solutions</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Features Showcase */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('appFeatures')}</Text>
          
          <View style={styles.featuresGrid}>
            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: '#E8F5E8' }]}>
                <Ionicons name="partly-sunny" size={24} color="#4CAF50" />
              </View>
              <Text style={styles.featureText}>{t('weatherAnalysis')}</Text>
            </View>
            
            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: '#E3F2FD' }]}>
                <Ionicons name="analytics" size={24} color="#2196F3" />
              </View>
              <Text style={styles.featureText}>{t('aiAdvisor')}</Text>
            </View>
            
            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: '#FFF3E0' }]}>
                <Ionicons name="leaf" size={24} color="#FF9800" />
              </View>
              <Text style={styles.featureText}>{t('cropHealth')}</Text>
            </View>
            
            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: '#F3E5F5' }]}>
                <Ionicons name="newspaper" size={24} color="#9C27B0" />
              </View>
              <Text style={styles.featureText}>{t('agriNews')}</Text>
            </View>
          </View>
        </View>

        {/* Logout Button */}
        <View style={styles.logoutSection}>
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={22} color="#D32F2F" />
            <Text style={styles.logoutText}>{t('logout')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  refreshButton: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  // Profile Header
  profileHeader: {
    padding: 20,
    paddingTop: 80,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  profileImageContainer: {
    marginBottom: 15,
  },
  profileImageWrapper: {
    position: 'relative',
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 14,
    color: '#E8F5E8',
    marginBottom: 5,
  },
  userLocation: {
    fontSize: 14,
    color: '#E8F5E8',
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    padding: 15,
    width: '100%',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 11,
    color: '#E8F5E8',
    textAlign: 'center',
  },

  // Sections
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
  },

  // Notification Section
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  notificationTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: '#FF5252',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  viewButtonText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
    marginRight: 4,
  },

  // Language Grid
  languageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  languageCard: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  languageCardActive: {
    backgroundColor: '#E8F5E8',
    borderColor: '#4CAF50',
  },
  languageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  languageFlag: {
    fontSize: 24,
  },
  languageBadge: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  languageNativeName: {
    fontSize: 14,
    color: '#666',
  },
  activeIndicator: {
    marginTop: 10,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  activeText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  // Info Card
  infoCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 15,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },

  // Features Grid
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureItem: {
    width: '48%',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    marginBottom: 15,
  },
  featureIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
    textAlign: 'center',
  },

  // Logout Section
  logoutSection: {
    padding: 20,
    paddingTop: 10,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFEBEE',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#D32F2F',
    marginLeft: 10,
  },

  bottomSpacer: {
    height: 30,
  },
});

export default ProfileScreen;