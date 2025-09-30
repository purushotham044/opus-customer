import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { setUser, authenticate, getAccounts } from '../utils/appState';
import { moderateScale } from '../utils/responsive';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigation = useNavigation();

  const handleLogin = () => {
    const login = email?.trim();
    if (!login) {
      Alert.alert('Missing', 'Enter phone or email');
      return;
    }

    // Try authenticating against local accounts list
    const result = authenticate({ login, password });
    if (result.ok) {
      navigation.navigate('ServiceSectorSelection' as never);
      return;
    }

    // Fallback: allow quick login without prior signup
    setUser({ name: login.split('@')[0] || 'User', phone: login, email: login });
    navigation.navigate('ServiceSectorSelection' as never);
  };

  return (
    <LinearGradient colors={["#0A0F4A", "#001973"]} start={{x:0,y:0}} end={{x:0,y:1}} style={styles.gradientBg}>
    <SafeAreaView style={styles.container}>
      {/* Logo + Title */}
      <View style={styles.logoWrap}>
        <Text style={styles.logoMark}>OPUS</Text>
        <Text style={styles.title}>Agent login</Text>
      </View>

      {/* Input: Email */}
      <View style={[styles.inputWrap, styles.inputRow]}>
        <Ionicons name="call-outline" size={moderateScale(20)} color="#8E9BB9" style={styles.leadingIcon} />
        <TextInput
          style={styles.input}
          placeholder="Phone Number / Email"
          value={email}
          onChangeText={setEmail}
          placeholderTextColor="#A7A7A7"
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      {/* Input: Password */}
      <View style={[styles.inputWrap, styles.inputRow]}>
        <Ionicons name="lock-closed-outline" size={moderateScale(20)} color="#8E9BB9" style={styles.leadingIcon} />
        <TextInput
          style={styles.input}
          placeholder="Password / OTP"
          value={password}
          onChangeText={setPassword}
          placeholderTextColor="#A7A7A7"
          secureTextEntry={!showPassword}
          autoCapitalize="none"
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={moderateScale(20)} color="#8E9BB9" />
        </TouchableOpacity>
      </View>

      {/* Forgot password */}
      <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('ForgotPassword' as never)}>
        <Text style={styles.linkRight}>Forgot Password?</Text>
      </TouchableOpacity>

      {/* Login button */}
      <TouchableOpacity
        style={styles.loginButton}
        onPress={handleLogin}
      >
        <Text style={styles.loginButtonText}>Login</Text>
      </TouchableOpacity>

      {/* Sign up */}
      <View style={{ height: moderateScale(18) }} />
      <Text style={styles.signupRow}>
        Don't have an account? <Text style={styles.signupLink} onPress={() => navigation.navigate('CreateAccount' as never)}>Sign Up</Text>
      </Text>

      {/* Skip at bottom */}
      <TouchableOpacity style={styles.skipBottomBtn} onPress={() => navigation.navigate('Dashboard' as never)} activeOpacity={0.85}>
        <Text style={styles.skipBottomText}>Skip</Text>
      </TouchableOpacity>
    </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBg: { flex: 1 },
  container: {
    flex: 1,
    padding: moderateScale(20),
    justifyContent: 'center',
  },
  skipBottomBtn: { marginTop: moderateScale(24), alignSelf: 'center', paddingVertical: moderateScale(8), paddingHorizontal: moderateScale(16), borderRadius: moderateScale(12), backgroundColor: 'rgba(255,255,255,0.12)' },
  skipBottomText: { color: '#ffffff', fontWeight: '700' },
  logoWrap: {
    alignItems: 'center',
    marginBottom: moderateScale(40),
  },
  logoMark: {
    color: '#ffffff',
    fontSize: moderateScale(40),
    fontWeight: '900',
    letterSpacing: 1,
  },
  title: {
    color: '#ffffff',
    fontSize: moderateScale(18),
    marginTop: moderateScale(8),
    fontWeight: '600',
  },
  inputWrap: {
    backgroundColor: '#fff',
    borderRadius: moderateScale(14),
    paddingHorizontal: moderateScale(12),
    height: moderateScale(56),
    marginBottom: moderateScale(14),
    justifyContent: 'center',
  },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  leadingIcon: { marginRight: moderateScale(10) },
  input: {
    flex: 1,
    color: '#000',
    fontSize: moderateScale(14),
  },
  linkRight: {
    color: '#8E9BB9',
    alignSelf: 'flex-end',
    marginBottom: moderateScale(20),
    fontSize: moderateScale(12),
  },
  loginButton: {
    backgroundColor: '#3B5BFD',
    paddingVertical: moderateScale(16),
    borderRadius: moderateScale(14),
    alignItems: 'center',
    alignSelf: 'stretch',
    shadowColor: '#3B5BFD',
    shadowOpacity: 0.35,
    shadowRadius: moderateScale(8),
    shadowOffset: { width: 0, height: moderateScale(4) },
    elevation: 3,
  },
  loginButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: moderateScale(16),
  },
  signupRow: {
    color: '#ffffff',
    textAlign: 'center',
    fontSize: moderateScale(13),
  },
  signupLink: {
    color: '#00D4D8',
    fontWeight: '700',
  },
});

export default LoginScreen;