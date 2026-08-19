// app.js
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from './supabase';

// Import all screens
import WeatherAIAnalyzer from './screens/WeatherAIAnalyzer';
import CropDetection from './screens/CropDetection';
import Market from './screens/Market';
import Profile from './screens/Profile';
import SoilData from './screens/SoilData';
import AuthScreen from './screens/AuthScreen';
import NotificationsScreen from './screens/Notifications';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'FarmAI') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'CropDetection') {
            iconName = focused ? 'search' : 'search-outline';
          } else if (route.name === 'Marketplace') {
            iconName = focused ? 'cart' : 'cart-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2E7D32',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerStyle: {
          backgroundColor: '#2E7D32',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen 
        name="FarmAI" 
        component={WeatherAIAnalyzer}
        options={{
          title: 'Farm AI Analyzer',
          headerShown: false,
        }}
      />
      <Tab.Screen 
        name="CropDetection" 
        component={CropDetection}
        options={{
          title: 'Crop Detection',
          headerShown: false,
        }}
      />
      <Tab.Screen 
        name="Marketplace" 
        component={Market}
        options={{
          title: 'Marketplace',
          headerShown: false,
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={Profile}
        options={{
          title: 'Profile & Settings',
          headerShown: false,
        }}
      />
      <Tab.Screen 
  name="Notifications" 
  component={NotificationsScreen}
  options={{
    title: 'Alerts',
    tabBarIcon: ({ focused, color, size }) => (
      <Ionicons name={focused ? 'notifications' : 'notifications-outline'} size={size} color={color} />
    ),
  }}
/>
    </Tab.Navigator>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    
    // Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setIsAuthenticated(!!session);
        setLoading(false);
      }
    );

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
    } catch (error) {
      console.error('Auth check error:', error);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <View style={styles.container}>
        <Stack.Navigator>
          {!isAuthenticated ? (
            <Stack.Screen 
              name="Auth" 
              component={AuthScreen} 
              options={{ headerShown: false }}
            />
          ) : (
            <>
              <Stack.Screen 
                name="MainTabs" 
                component={MainTabs} 
                options={{ headerShown: false }} 
              />
              <Stack.Screen 
                name="SoilData" 
                component={SoilData} 
                options={{
                  title: 'Soil Analysis',
                  headerShown: true,
                  headerStyle: { backgroundColor: '#2E7D32' },
                  headerTintColor: '#FFFFFF',
                }}
              />
            </>
          )}
        </Stack.Navigator>
        <StatusBar style="auto" />
      </View>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
});