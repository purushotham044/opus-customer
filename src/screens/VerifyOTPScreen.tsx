import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar, Platform, Keyboard, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { otpService } from '../services/otp';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

const VerifyOTPScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const phone: string | undefined = route.params?.phone;

  const [otp, setOtp] = useState<string>('');
  const [secondsLeft, setSecondsLeft] = useState<number>(RESEND_SECONDS);
  const inputRef = useRef<TextInput>(null);
  const focusRetryRef = useRef<number>(0);
  const [verifying, setVerifying] = useState<boolean>(false);
  const [resending, setResending] = useState<boolean>(false);

  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Ensure input gets focus after mount/navigation transitions; retry if keyboard doesn't show
    const tryFocus = () => {
      inputRef.current?.focus();
      // On Android, sometimes initial focus doesn't trigger the keyboard. Nudge it.
      if (Platform.OS === 'android') {
        setTimeout(() => {
          if (!Keyboard.isVisible?.()) {
            inputRef.current?.blur();
            setTimeout(() => inputRef.current?.focus(), 50);
          }
        }, 120);
      }
    };
    const t = setTimeout(tryFocus, 250);
    return () => clearTimeout(t);
  }, []);

  const canResend = secondsLeft === 0;
  const canVerify = otp.replace(/\D/g, '').length === OTP_LENGTH;

  const handleChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, OTP_LENGTH);
    setOtp(digits);
  };

  const handleResend = async () => {
    if (!canResend || !phone) return;
    try {
      setResending(true);
      const normalized = `+${String(phone).replace(/\D/g, '')}`;
      const resp = await otpService.sendOtp({ phone: normalized });
      if (!resp.success) {
        Alert.alert('Failed to resend OTP', resp.error || 'Please try again.');
        return;
      }
      setSecondsLeft(RESEND_SECONDS);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Could not resend OTP');
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async () => {
    if (!canVerify || !phone) return;
    try {
      setVerifying(true);
      const normalized = `+${String(phone).replace(/\D/g, '')}`;
      const resp = await otpService.verifyOtp({ phone: normalized, code: otp });
      if (!resp.success) {
        Alert.alert('Invalid code', resp.error || 'Please check the OTP and try again.');
        return;
      }
      // Navigate to next flow (e.g., dashboard or onboarding)
      navigation.navigate('ServiceSectorSelection' as never);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Could not verify OTP');
    } finally {
      setVerifying(false);
    }
  };

  const boxes = useMemo(() => {
    const chars = otp.split('');
    return new Array(OTP_LENGTH).fill(0).map((_, idx) => chars[idx] ?? '');
  }, [otp]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a1a4a" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <View style={styles.brandContainer}>
        <Text style={styles.brandName}>OPUS</Text>
        <Text style={styles.subtitle}>Enter OTP</Text>
        {phone ? <Text style={styles.helper}>Sent to {phone}</Text> : null}
      </View>

      {/* Hidden input captures all digits */}
      <TextInput
        ref={inputRef}
        value={otp}
        onChangeText={handleChange}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        maxLength={OTP_LENGTH}
        style={styles.hiddenInput}
        autoFocus
        importantForAutofill="yes"
        blurOnSubmit={false}
        onFocus={() => {
          // On Android, ensure keyboard shows when focusing the hidden input
          if (Platform.OS === 'android') {
            setTimeout(() => Keyboard.show?.(), 0)
          }
        }}
      />

      {/* OTP boxes */}
      <TouchableOpacity activeOpacity={0.9} onPress={() => inputRef.current?.focus()}>
        <View style={styles.otpRow}>
          {boxes.map((char, idx) => (
            <View key={idx} style={[styles.otpBox, char ? styles.otpBoxFilled : undefined]}>
              <Text style={styles.otpChar}>{char}</Text>
            </View>
          ))}
        </View>
      </TouchableOpacity>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={handleResend}
          disabled={!canResend}
          style={[styles.resendLink, !canResend && styles.resendLinkDisabled]}
        >
          <Text style={styles.resendText}>{resending ? 'Sending…' : (canResend ? 'Resend OTP' : `Resend in ${secondsLeft}s`)}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleVerify}
          disabled={!canVerify}
          style={[styles.verifyButton, !canVerify && styles.verifyButtonDisabled]}
        >
          <Text style={styles.verifyText}>{verifying ? 'Verifying…' : 'Verify'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a1a4a' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10 },
  backButton: { padding: 8 },
  brandContainer: { alignItems: 'center', marginTop: 40, marginBottom: 30 },
  brandName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 2,
    marginBottom: 8,
    fontFamily: Platform.OS === 'android' ? 'sans-serif-bold' : undefined,
  },
  subtitle: { fontSize: 18, color: '#ffffff', fontWeight: '500' },
  helper: { marginTop: 6, color: '#ffffff', opacity: 0.8 },
  hiddenInput: { position: 'absolute', opacity: 0, height: 1, width: 1 },
  otpRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  otpBox: {
    height: 40,
    width: 40,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    marginHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpBoxFilled: { backgroundColor: '#e9efff' },
  otpChar: { fontSize: 18, color: '#000', fontWeight: '600' },
  actions: { paddingHorizontal: 20, marginTop: 24 },
  resendLink: { alignSelf: 'center', marginBottom: 20 },
  resendLinkDisabled: { opacity: 0.6 },
  resendText: { color: '#cfd8ff', fontSize: 16 },
  verifyButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifyButtonDisabled: { opacity: 0.7 },
  verifyText: { color: '#ffffff', fontSize: 18, fontWeight: '600' },
});

export default VerifyOTPScreen;
