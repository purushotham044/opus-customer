import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import BackButton from '../components/BackButton';
import { moderateScale } from '../utils/responsive';

const SecurityScreen: React.FC = () => {
  const navigation = useNavigation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pin, setPin] = useState('');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.topRow}>
          <BackButton style={styles.backBtn} color="#0A0F4A" size={moderateScale(22)} />
          <Text style={styles.headerTitle}>Security</Text>
        </View>

        {/* Change Password Card */}
        <View style={[styles.card, styles.cardShadow]}>
          <Text style={styles.cardTitle}>Change Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Current password"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            value={currentPassword}
            onChangeText={setCurrentPassword}
          />
          <TextInput
            style={styles.input}
            placeholder="New password"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />
          <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.9}>
            <Text style={styles.primaryBtnText}>Update Password</Text>
          </TouchableOpacity>
        </View>

        {/* PIN Lock Card */}
        <View style={[styles.card, styles.cardShadow]}>
          <Text style={styles.cardTitle}>PIN Lock</Text>
          <TextInput
            style={styles.input}
            placeholder="Set a 4-digit PIN"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            maxLength={4}
            secureTextEntry
            value={pin}
            onChangeText={setPin}
          />
          <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.9}>
            <Text style={styles.primaryBtnText}>Save PIN</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0F4A', padding: moderateScale(20) },
  scrollContent: { paddingBottom: moderateScale(120) },
  topRow: { flexDirection:'row', alignItems:'center', marginBottom: moderateScale(12) },
  backBtn: { width: moderateScale(36), height: moderateScale(36), borderRadius: moderateScale(18), backgroundColor:'#E6ECFF', alignItems:'center', justifyContent:'center', marginRight: moderateScale(8) },
  headerTitle: { color:'#ffffff', fontWeight:'800', fontSize: moderateScale(22) },
  card: { backgroundColor:'#ffffff', borderRadius: moderateScale(16), padding: moderateScale(16), marginBottom: moderateScale(16) },
  cardShadow: { shadowColor:'#000', shadowOpacity:0.08, shadowRadius:8, shadowOffset:{ width:0, height:4 }, elevation:2 },
  cardTitle: { color:'#111827', fontWeight:'700', marginBottom: moderateScale(12), fontSize: moderateScale(16) },
  input: { backgroundColor:'#F3F4F6', borderRadius: moderateScale(14), padding: moderateScale(12), color:'#111827', marginBottom: moderateScale(12) },
  primaryBtn: { backgroundColor:'#3B5BFD', alignItems:'center', justifyContent:'center', paddingVertical: moderateScale(12), borderRadius: moderateScale(14) },
  primaryBtnText: { color:'#ffffff', fontWeight:'700' },
});

export default SecurityScreen;
