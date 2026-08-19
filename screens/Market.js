import React, { useState, useEffect, useCallback } from 'react';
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
  Alert,
  Modal,
  TextInput,
  FlatList,
  Image,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { LineChart, BarChart } from 'react-native-chart-kit';
import LottieView from 'lottie-react-native';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

// --- Multilingual Translations ---
const translations = {
  en: {
    title: 'Market Hub',
    subtitle: 'Prices & Products',
    selectCrop: 'Select Crop',
    currentPriceLabel: 'Current Market Price',
    nextWeek: 'Next Week',
    nextMonth: 'Next Month',
    priceTrend: 'Price Trend',
    tradingVolume: 'Trading Volume',
    regionalPrices: 'Regional Prices',
    marketInsights: 'Market Insights',
    priceAlerts: 'Price Alerts',
    shareReport: 'Share Report',
    comingSoon: 'Coming Soon',
    comingSoonMsg: 'This feature will be available in the next update!',
    analyzing: 'Analyzing Market Data...',
    analysisFailed: 'Analysis Failed',
    analysisError: 'Could not fetch data. Please try again.',
    location: 'Location',
    fetchingLocation: 'Fetching location...',
    searchLocation: 'Search Location',
    selectLocation: 'Select Location',
    marketPlace: 'Marketplace',
    marketPrices: 'Market Prices',
    orderProducts: 'Order Products',
    buyNow: 'Buy Now',
    addToCart: 'Add to Cart',
    featuredProducts: 'Products Near You',
    popularItems: 'Popular Items',
    seeds: 'Seeds',
    fertilizers: 'Fertilizers',
    equipment: 'Equipment',
    pesticides: 'Pesticides',
    viewAll: 'View All',
    inStock: 'In Stock',
    outOfStock: 'Out of Stock',
    quantity: 'Qty',
    price: 'Price',
    delivery: 'Delivery',
    free: 'Free',
    rating: 'Rating',
    reviews: 'reviews',
    searchProducts: 'Search products...',
    categories: 'Categories',
    all: 'All',
    analyzingPrices: 'Analyzing Prices...',
    analyzingProducts: 'Finding Products...',
  }
};
// --- End Translations ---

// --- API Keys ---
const GEMINI_API_KEY = 'AIzaSyCctMxFS_Rs-QRtBE1FYLG0csdGYe3-tDs'; 
const LOCATION_IQ_API_KEY = 'pk.dc8c59e2e4963bd2523154f9f8a56907';

const MarketScreen = ({ route, navigation }) => {
  const [activeTab, setActiveTab] = useState('prices'); 
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [showCropModal, setShowCropModal] = useState(false); // New state for Crop List Modal
  const [timeRange, setTimeRange] = useState('7d');
  
  const [marketData, setMarketData] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [location, setLocation] = useState('India');
  const [coords, setCoords] = useState(null);
  const [showLocationSearch, setShowLocationSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const [activeCategory, setActiveCategory] = useState('all');
  const [cartItems, setCartItems] = useState([]);
  const [products, setProducts] = useState([]); 
  const [isFetchingProducts, setIsFetchingProducts] = useState(false);
  const [productError, setProductError] = useState(false);

  const { currentLanguage: langParam } = route.params || {};
  const currentLanguage = langParam || 'en';

  const t = useCallback((key) => {
    return translations[currentLanguage]?.[key] || translations.en[key] || key;
  }, [currentLanguage]);

  const categories = [
    { id: 'all', name: t('all'), icon: 'apps' },
    { id: 'seeds', name: t('seeds'), icon: 'seedling' },
    { id: 'fertilizers', name: t('fertilizers'), icon: 'flask' },
    { id: 'equipment', name: t('equipment'), icon: 'tools' },
    { id: 'pesticides', name: t('pesticides'), icon: 'shield-alt' },
  ];
  
  const crops = ['Tomato', 'Wheat', 'Potato', 'Onion', 'Rice', 'Cotton', 'Sugarcane', 'Maize'];

  // --- Location Functions ---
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
      return 'Unknown Location';
    } catch (error) {
      return 'Unknown Location';
    }
  };

  const getCurrentLocation = async () => {
    setLocation(t('fetchingLocation'));
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') throw new Error('Permission denied');
      
      let locationResult = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const lat = locationResult.coords.latitude;
      const lng = locationResult.coords.longitude;
      const locationName = await reverseGeocode(lat, lng);
      
      setLocation(locationName);
      setCoords({ lat, lng });
      await AsyncStorage.setItem('marketLocation', locationName);
    } catch (err) {
      setLocation('India'); 
    }
  };

  const loadSavedLocation = async () => {
    try {
      const savedLocation = await AsyncStorage.getItem('marketLocation');
      if (savedLocation) setLocation(savedLocation);
      else await getCurrentLocation(); 
    } catch (error) {
      await getCurrentLocation();
    }
  };

  const searchLocations = async (query) => {
    if (query.length < 2) { setLocationSuggestions([]); return; }
    setSearchLoading(true);
    try {
      const response = await fetch(
        `https://us1.locationiq.com/v1/search.php?key=${LOCATION_IQ_API_KEY}&q=${encodeURIComponent(query)}&format=json&limit=5`
      );
      if (response.ok) {
        const data = await response.json();
        setLocationSuggestions(data);
      }
    } catch (error) {} finally { setSearchLoading(false); }
  };

  const selectLocation = async (suggestion) => {
    setSearchLoading(true);
    try {
      const lat = parseFloat(suggestion.lat);
      const lng = parseFloat(suggestion.lon);
      const locationName = `${suggestion.display_name.split(',')[0]}, ${suggestion.display_name.split(',')[1]}`;
      setLocation(locationName);
      setCoords({ lat, lng });
      await AsyncStorage.setItem('marketLocation', locationName);
      setShowLocationSearch(false);
      setSearchQuery('');
      setLocationSuggestions([]);
    } catch (error) {} finally { setSearchLoading(false); }
  };

  // --- Safe JSON Parser ---
  const extractValidJSON = (text) => {
    try {
      const cleanedText = text.replace(/```json/gi, '').replace(/```/g, '').trim();
      const startIndex = cleanedText.indexOf('{');
      const endIndex = cleanedText.lastIndexOf('}') + 1;
      const jsonString = cleanedText.slice(startIndex, endIndex);
      return JSON.parse(jsonString);
    } catch (e) {
      throw new Error("JSON Parsing failed");
    }
  };

  // --- AI Market Analysis Function ---
  const fetchMarketAnalysis = async () => {
    if (!selectedCrop) return;
    setIsAnalyzing(true);
    setAnalysisError(false);

    const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const prompt = `You are a market analyst. User is in ${location}.
Respond ONLY with a raw JSON object. Do not use markdown blocks.
JSON Schema:
{
  "currentPrice": "e.g. ₹45/kg",
  "change": "e.g. +12%",
  "isPositive": true/false,
  "description": "Short 1 line market summary",
  "prediction": {"nextWeek": "string", "nextMonth": "string", "trend": "upward/downward/stable"},
  "historicalData": [10, 15, 20, 25, 30, 35, 40],
  "volumeData": [100, 150, 200, 250, 300, 350, 400],
  "regions": [
    {"name": "Region 1", "price": "₹40/kg", "change": "+2%"},
    {"name": "Region 2", "price": "₹42/kg", "change": "-1%"}
  ]
}
Search live data for ${selectedCrop} price in India/ ${location}.`;

    try {
      const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2 }
        })
      });

      if (!response.ok) throw new Error('API request failed');

      const responseData = await response.json();
      const aiText = responseData.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (aiText) {
        const aiJson = extractValidJSON(aiText);
        setMarketData(aiJson);
      } else {
        throw new Error("Empty AI response");
      }
    } catch (error) {
      setAnalysisError(true);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // --- AI Marketplace Function ---
  const fetchMarketplaceProducts = async () => {
    setIsFetchingProducts(true);
    setProductError(false);
    
    const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`;
    const categoryQuery = activeCategory === 'all' ? 'agricultural supplies' : t(activeCategory);
    
    const prompt = `You are an e-commerce assistant. User is in ${location}.
Respond ONLY with a raw JSON object. Do not use markdown blocks.
JSON Schema:
{
  "products": [
    {
      "id": "1",
      "name": "Product Name",
      "category": "seeds/fertilizers/equipment/pesticides",
      "price": "₹250",
      "originalPrice": "₹300",
      "image": "https://images.unsplash.com/photo-1592982537447-6f2da6c0c2bb?auto=format&fit=crop&w=400&q=80",
      "rating": 4.5,
      "reviews": 128,
      "inStock": true,
      "delivery": "free"
    }
  ]
}
Generate 6 realistic products for category: ${categoryQuery} available in India.`;

    try {
      const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.5 }
        })
      });

      if (!response.ok) throw new Error('API request failed');

      const responseData = await response.json();
      const aiText = responseData.candidates?.[0]?.content?.parts?.[0]?.text;

      if (aiText) {
        const aiJson = extractValidJSON(aiText);
        if (aiJson.products) setProducts(aiJson.products);
      } else {
        throw new Error("Empty AI response");
      }
    } catch (error) {
      setProductError(true);
    } finally {
      setIsFetchingProducts(false);
    }
  };

  useEffect(() => { loadSavedLocation(); }, []);

  useEffect(() => {
    if (activeTab === 'prices') fetchMarketAnalysis();
  }, [selectedCrop, location, activeTab]);

  useEffect(() => {
    if (activeTab === 'market') fetchMarketplaceProducts();
  }, [activeCategory, location, activeTab]);

  const onRefresh = async () => {
    setRefreshing(true);
    if (activeTab === 'prices') await fetchMarketAnalysis();
    else await fetchMarketplaceProducts();
    setRefreshing(false);
  };

  // --- Helper Functions ---
  const chartConfig = {
    backgroundGradientFrom: '#FFFFFF',
    backgroundGradientTo: '#FFFFFF',
    color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    propsForDots: { r: '4', strokeWidth: '2', stroke: '#4CAF50' }
  };

  const getChartData = () => {
    const data = marketData?.historicalData || [0,0,0,0,0,0,0];
    return { labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], datasets: [{ data }] };
  };

  const getVolumeData = () => {
    const data = marketData?.volumeData || [0,0,0,0,0,0,0];
    return { labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], datasets: [{ data }] };
  };

  // --- Render Product Card (Improved UI) ---
  const ProductCard = ({ product }) => (
    <View style={styles.productCard}>
      <Image source={{ uri: product.image }} style={styles.productImage} />
      <View style={[styles.productBadge, { backgroundColor: product.inStock ? '#E8F5E8' : '#FFEBEE' }]}>
        <Text style={[styles.productBadgeText, { color: product.inStock ? '#2E7D32' : '#D32F2F' }]}>
          {product.inStock ? t('inStock') : t('outOfStock')}
        </Text>
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
        <View style={styles.priceContainer}>
          <Text style={styles.productPrice}>{product.price}</Text>
          {product.originalPrice !== product.price && (
            <Text style={styles.originalPrice}>{product.originalPrice}</Text>
          )}
        </View>
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={14} color="#FFC107" />
          <Text style={styles.rating}>{product.rating}</Text>
          <Text style={styles.reviews}>({product.reviews})</Text>
        </View>
      </View>
      <View style={styles.productActions}>
        <TouchableOpacity style={styles.addToCartBtn} disabled={!product.inStock}>
          <Ionicons name="cart-outline" size={18} color="#2E7D32" />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.buyNowBtn, !product.inStock && {backgroundColor: '#BDBDBD'}]} disabled={!product.inStock}>
          <Text style={styles.buyNowText}>{t('buyNow')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <LinearGradient colors={['#E8F5E9', '#F1F8E9', '#FFFFFF']} style={styles.gradientBackground}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#E8F5E9" />

        {/* --- Location Modal --- */}
        <Modal visible={showLocationSearch} animationType="slide" transparent={true}>
          <View style={styles.modalContainer}>
            <View style={styles.searchContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('searchLocation')}</Text>
                <TouchableOpacity onPress={() => setShowLocationSearch(false)}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              <TextInput
                style={styles.modalInput}
                placeholder="Search..."
                value={searchQuery}
                onChangeText={(text) => { setSearchQuery(text); searchLocations(text); }}
              />
              <FlatList
                data={locationSuggestions}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.suggestionItem} onPress={() => selectLocation(item)}>
                    <Ionicons name="location" size={18} color="#4CAF50" />
                    <Text style={styles.suggestionText}>{item.display_name}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>
        </Modal>

        {/* --- Crop Selection Modal (NEW) --- */}
        <Modal visible={showCropModal} animationType="fade" transparent={true}>
          <View style={styles.modalContainerCenter}>
            <View style={styles.cropListContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('selectCrop')}</Text>
                <TouchableOpacity onPress={() => setShowCropModal(false)}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              <FlatList
                data={crops}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <TouchableOpacity 
                    style={[styles.cropListItem, selectedCrop === item && styles.cropListItemActive]} 
                    onPress={() => { setSelectedCrop(item); setShowCropModal(false); }}
                  >
                    <Text style={[styles.cropListText, selectedCrop === item && {color: '#FFFFFF'}]}>{item}</Text>
                    {selectedCrop === item && <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />}
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>
        </Modal>

        {/* --- Header --- */}
        <LinearGradient colors={['#2E7D32', '#4CAF50']} style={styles.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={{alignItems: 'center'}}>
              <Text style={styles.headerTitle}>{t('title')}</Text>
              <TouchableOpacity style={styles.locationBadge} onPress={() => setShowLocationSearch(true)}>
                <Ionicons name="location" size={12} color="#FFFFFF" />
                <Text style={styles.locationText}>{location}</Text>
                <Ionicons name="chevron-down" size={12} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <View style={{width: 24}} />
          </View>
        </LinearGradient>

        {/* --- Main Tab Switcher --- */}
        <View style={styles.mainTabs}>
          <TouchableOpacity style={[styles.tabBtn, activeTab === 'prices' && styles.tabBtnActive]} onPress={() => setActiveTab('prices')}>
            <Ionicons name="analytics" size={18} color={activeTab === 'prices' ? '#FFFFFF' : '#4CAF50'} />
            <Text style={[styles.tabText, activeTab === 'prices' && styles.tabTextActive]}>{t('marketPrices')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tabBtn, activeTab === 'market' && styles.tabBtnActive]} onPress={() => setActiveTab('market')}>
            <Ionicons name="storefront" size={18} color={activeTab === 'market' ? '#FFFFFF' : '#4CAF50'} />
            <Text style={[styles.tabText, activeTab === 'market' && styles.tabTextActive]}>{t('marketPlace')}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4CAF50']} />}
        >
          {/* --- PRICES TAB --- */}
          {activeTab === 'prices' && (
            <View style={styles.pageContent}>
              {/* New Dropdown for Crop Selection */}
              <View style={styles.dropdownSection}>
                <Text style={styles.sectionTitle}>{t('selectCrop')}</Text>
                <TouchableOpacity style={styles.dropdownSelector} onPress={() => setShowCropModal(true)}>
                  <Text style={styles.dropdownSelectorText}>{selectedCrop}</Text>
                  <Ionicons name="chevron-down-circle" size={24} color="#2E7D32" />
                </TouchableOpacity>
              </View>

              {isAnalyzing && (
                <View style={styles.centerLoading}>
                  <ActivityIndicator size="large" color="#2E7D32" />
                  <Text style={styles.loadingMsg}>{t('analyzingPrices')}</Text>
                </View>
              )}

              {marketData && !isAnalyzing && (
                <>
                  <View style={styles.priceCard}>
                    <Text style={styles.priceCropName}>{selectedCrop}</Text>
                    <Text style={styles.priceDesc}>{marketData.description}</Text>
                    <View style={styles.mainPriceRow}>
                      <Text style={styles.hugePrice}>{marketData.currentPrice}</Text>
                      <View style={[styles.badge, { backgroundColor: marketData.isPositive ? '#E8F5E8' : '#FFEBEE' }]}>
                        <Ionicons name={marketData.isPositive ? 'arrow-up' : 'arrow-down'} size={14} color={marketData.isPositive ? '#2E7D32' : '#D32F2F'} />
                        <Text style={[styles.badgeText, { color: marketData.isPositive ? '#2E7D32' : '#D32F2F' }]}>{marketData.change}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.chartBox}>
                    <Text style={styles.sectionTitle}>{t('priceTrend')}</Text>
                    <LineChart
                      data={getChartData()}
                      width={width - 40}
                      height={200}
                      chartConfig={chartConfig}
                      bezier
                      style={{ borderRadius: 16, marginTop: 10 }}
                    />
                  </View>
                </>
              )}
            </View>
          )}

          {/* --- MARKETPLACE TAB --- */}
          {activeTab === 'market' && (
            <View style={styles.pageContent}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.catChip, activeCategory === cat.id && styles.catChipActive]}
                    onPress={() => setActiveCategory(cat.id)}
                  >
                    <FontAwesome5 name={cat.icon} size={14} color={activeCategory === cat.id ? '#FFFFFF' : '#2E7D32'} />
                    <Text style={[styles.catText, activeCategory === cat.id && styles.catTextActive]}>{cat.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {isFetchingProducts && (
                <View style={styles.centerLoading}>
                  <ActivityIndicator size="large" color="#2E7D32" />
                  <Text style={styles.loadingMsg}>{t('analyzingProducts')}</Text>
                </View>
              )}

              {!isFetchingProducts && products.length > 0 && (
                <View style={styles.productGrid}>
                  {products.map((p) => <ProductCard key={p.id} product={p} />)}
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBackground: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 8,
  },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' },
  locationBadge: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginTop: 4,
  },
  locationText: { fontSize: 12, color: '#FFFFFF', marginHorizontal: 4 },
  
  mainTabs: {
    flexDirection: 'row', backgroundColor: '#FFFFFF', margin: 16,
    borderRadius: 12, padding: 4, elevation: 2,
  },
  tabBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 10, borderRadius: 8, gap: 6,
  },
  tabBtnActive: { backgroundColor: '#4CAF50' },
  tabText: { fontSize: 14, fontWeight: 'bold', color: '#4CAF50' },
  tabTextActive: { color: '#FFFFFF' },

  pageContent: { paddingHorizontal: 16, paddingBottom: 30 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#2E7D32', marginBottom: 12 },

  // --- New Dropdown Styles ---
  dropdownSection: { marginBottom: 20 },
  dropdownSelector: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#FFFFFF', padding: 16, borderRadius: 12,
    borderWidth: 1, borderColor: '#E0E0E0', elevation: 2,
  },
  dropdownSelectorText: { fontSize: 16, fontWeight: 'bold', color: '#333' },

  // --- Crop Modal Styles ---
  modalContainerCenter: {
    flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 20,
  },
  cropListContainer: {
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, maxHeight: '70%',
  },
  cropListItem: {
    padding: 16, borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  cropListItemActive: { backgroundColor: '#4CAF50', borderRadius: 8, borderBottomWidth: 0 },
  cropListText: { fontSize: 16, color: '#333', fontWeight: '500' },

  // --- Price Card ---
  priceCard: {
    backgroundColor: '#FFFFFF', padding: 20, borderRadius: 16, elevation: 4, marginBottom: 20,
  },
  priceCropName: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  priceDesc: { fontSize: 14, color: '#666', marginTop: 4, marginBottom: 12 },
  mainPriceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hugePrice: { fontSize: 32, fontWeight: 'bold', color: '#2E7D32' },
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, gap: 4 },
  badgeText: { fontWeight: 'bold', fontSize: 14 },

  chartBox: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 16, elevation: 4 },
  
  // --- Marketplace Styles ---
  catScroll: { flexDirection: 'row', marginBottom: 20 },
  catChip: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF',
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
    marginRight: 10, borderWidth: 1, borderColor: '#E8F5E9', gap: 8,
  },
  catChipActive: { backgroundColor: '#4CAF50', borderColor: '#4CAF50' },
  catText: { fontSize: 14, fontWeight: 'bold', color: '#2E7D32' },
  catTextActive: { color: '#FFFFFF' },

  productGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  productCard: {
    width: (width - 40) / 2, backgroundColor: '#FFFFFF', borderRadius: 16,
    marginBottom: 16, overflow: 'hidden', elevation: 3, borderWidth: 1, borderColor: '#F0F0F0'
  },
  productImage: { width: '100%', height: 130, backgroundColor: '#F5F5F5' },
  productBadge: { position: 'absolute', top: 8, left: 8, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  productBadgeText: { fontSize: 10, fontWeight: 'bold' },
  productInfo: { padding: 12 },
  productName: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 6, height: 36 },
  priceContainer: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  productPrice: { fontSize: 16, fontWeight: 'bold', color: '#2E7D32' },
  originalPrice: { fontSize: 12, color: '#999', textDecorationLine: 'line-through' },
  ratingContainer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rating: { fontSize: 12, fontWeight: 'bold', color: '#333' },
  reviews: { fontSize: 11, color: '#666' },
  productActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  addToCartBtn: { padding: 12, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderRightColor: '#F0F0F0', flex: 0.3 },
  buyNowBtn: { flex: 0.7, backgroundColor: '#4CAF50', alignItems: 'center', justifyContent: 'center' },
  buyNowText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 },

  // Loader
  centerLoading: { alignItems: 'center', justifyContent: 'center', padding: 40 },
  loadingMsg: { marginTop: 12, fontSize: 16, color: '#2E7D32', fontWeight: '500' },

  // Location Modal
  modalContainer: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  searchContainer: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, height: '70%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  modalInput: { backgroundColor: '#F5F5F5', padding: 14, borderRadius: 12, fontSize: 16, marginBottom: 16 },
  suggestionItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F0F0F0', gap: 10 },
  suggestionText: { fontSize: 15, color: '#333' },
});

export default MarketScreen;