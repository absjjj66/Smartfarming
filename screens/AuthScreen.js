// screens/AuthScreen.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const AuthScreen = ({ navigation }) => {
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [fullName, setFullName] = useState('');
  const [step, setStep] = useState('phone'); // phone, otp
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const otpInputs = useRef([]);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const formatPhoneNumber = (text) => {
    let cleaned = text.replace(/\D/g, '');
    if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
    if (!cleaned.startsWith('91') && cleaned.length > 0) cleaned = '91' + cleaned;
    return cleaned;
  };

  const sendOTP = async () => {
    if (authMode === 'register' && !fullName.trim()) {
      Alert.alert('Error', 'Please enter your full name');
      return;
    }

    if (!phoneNumber || phoneNumber.length < 10) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }

    setLoading(true);
    const formattedPhone = formatPhoneNumber(phoneNumber); // e.g., "919876543210"
    const fullPhone = `+${formattedPhone}`; // e.g., "+919876543210"
    
    try {
      // PRE-CHECK: Use secure RPC function to check if the user exists bypassing RLS
      const { data: userExists, error: checkError } = await supabase
        .rpc('check_phone_exists', { phone_to_check: formattedPhone });

      if (checkError) {
        console.error("RPC check error:", checkError);
        throw checkError;
      }

      // 1. Block login if the number is NOT registered
      if (authMode === 'login' && !userExists) {
        Alert.alert(
          'Account Not Found', 
          'This phone number is not registered. Please switch to Register to create an account.'
        );
        setLoading(false);
        return;
      }

      // 2. Block registration if the number IS already registered
      if (authMode === 'register' && userExists) {
        Alert.alert(
          'Already Registered', 
          'This phone number is already registered. Please switch to Login.'
        );
        setLoading(false);
        return;
      }

      // If checks pass, send the OTP
      const { error } = await supabase.auth.signInWithOtp({
        phone: fullPhone,
      });

      if (error) throw error;

      Alert.alert('Success', 'OTP sent successfully!');
      setStep('otp');
      setCountdown(30);
    } catch (error) {
      console.error('OTP Error:', error);
      Alert.alert('Error', error.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      Alert.alert('Error', 'Please enter the complete 6-digit OTP');
      return;
    }

    setLoading(true);
    const formattedPhone = formatPhoneNumber(phoneNumber);
    const fullPhone = `+${formattedPhone}`;

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: fullPhone,
        token: otpCode,
        type: 'sms',
      });

      if (error) throw error;

      // Only insert profile data if they are actively registering
      if (authMode === 'register') {
        const { error: profileError } = await supabase
          .from('user_profiles')
          .upsert({
            user_id: data.user.id,
            full_name: fullName,
            phone_number: fullPhone,
            updated_at: new Date()
          }, { onConflict: 'user_id' });

        if (profileError) throw profileError;
        Alert.alert('Success', 'Registration successful!');
      } else {
        Alert.alert('Success', 'Logged in successfully!');
      }

      // Finalize login (navigation handled by App.js listener)
      await AsyncStorage.setItem('userLoggedIn', 'true');
      
    } catch (error) {
      console.error('Verification Error:', error);
      Alert.alert('Error', error.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Auto-focus next input
    if (text && index < 5) {
      otpInputs.current[index + 1].focus();
    }
  };

  const handleOtpKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputs.current[index - 1].focus();
    }
  };

  const renderPhoneStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.iconContainer}>
        <Ionicons name="leaf-outline" size={60} color="#2E7D32" />
      </View>
      
      <Text style={styles.title}>
        {authMode === 'login' ? 'Welcome Back' : 'Create an Account'}
      </Text>
      <Text style={styles.subtitle}>
        {authMode === 'login' 
          ? 'Enter your phone number to login' 
          : 'Enter your details to get started'}
      </Text>

      {/* Login / Register Toggle */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, authMode === 'login' && styles.activeTab]}
          onPress={() => setAuthMode('login')}
        >
          <Text style={[styles.tabText, authMode === 'login' && styles.activeTabText]}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, authMode === 'register' && styles.activeTab]}
          onPress={() => setAuthMode('register')}
        >
          <Text style={[styles.tabText, authMode === 'register' && styles.activeTabText]}>Register</Text>
        </TouchableOpacity>
      </View>

      {/* Name Input - Only visible during Registration */}
      {authMode === 'register' && (
        <View style={styles.nameInputContainer}>
          <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
          <TextInput
            style={styles.nameInput}
            placeholder="Enter your full name"
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
          />
        </View>
      )}
      
      {/* Phone Input */}
      <View style={styles.phoneInputContainer}>
        <View style={styles.countryCode}>
          <Text style={styles.countryCodeText}>+91</Text>
        </View>
        <TextInput
          style={styles.phoneInput}
          placeholder="9876543210"
          keyboardType="phone-pad"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          maxLength={10}
        />
      </View>
      
      <TouchableOpacity 
        style={styles.button} 
        onPress={sendOTP}
        disabled={loading}
      >
        <LinearGradient
          colors={['#2E7D32', '#1B5E20']}
          style={styles.gradientButton}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Send OTP</Text>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  const renderOtpStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.iconContainer}>
        <Ionicons name="key-outline" size={60} color="#2E7D32" />
      </View>
      <Text style={styles.title}>Verify OTP</Text>
      <Text style={styles.subtitle}>Enter the 6-digit code sent to +91 {phoneNumber}</Text>
      
      <View style={styles.otpContainer}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => otpInputs.current[index] = ref}
            style={styles.otpInput}
            value={digit}
            onChangeText={(text) => handleOtpChange(text, index)}
            onKeyPress={(e) => handleOtpKeyPress(e, index)}
            keyboardType="numeric"
            maxLength={1}
            textAlign="center"
          />
        ))}
      </View>
      
      {countdown > 0 ? (
        <Text style={styles.resendText}>Resend OTP in {countdown}s</Text>
      ) : (
        <TouchableOpacity onPress={sendOTP}>
          <Text style={styles.resendLink}>Resend OTP</Text>
        </TouchableOpacity>
      )}
      
      <TouchableOpacity 
        style={styles.button} 
        onPress={verifyOTP}
        disabled={loading}
      >
        <LinearGradient
          colors={['#2E7D32', '#1B5E20']}
          style={styles.gradientButton}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Verify & Continue</Text>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {step === 'phone' && renderPhoneStep()}
          {step === 'otp' && renderOtpStep()}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  stepContainer: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E8F5E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1B5E20',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 4,
    marginBottom: 30,
    width: '100%',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#1B5E20',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 30,
  },
  countryCode: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
    borderWidth: 1,
    borderRightWidth: 0,
    borderColor: '#E0E0E0',
  },
  countryCodeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  phoneInput: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: 16,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 30,
  },
  otpInput: {
    width: 50,
    height: 55,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  resendText: {
    fontSize: 14,
    color: '#999',
    marginBottom: 20,
  },
  resendLink: {
    fontSize: 14,
    color: '#2E7D32',
    fontWeight: '600',
    marginBottom: 20,
  },
  nameInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 20,
    paddingHorizontal: 15,
  },
  inputIcon: {
    marginRight: 10,
  },
  nameInput: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
  },
  button: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  gradientButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default AuthScreen;