import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, SafeAreaView, ScrollView, Image, Platform } from 'react-native';
import { moderateScale } from '../utils/responsive';
import { Ionicons } from '@expo/vector-icons';
import OpusAgentLogo from '../components/OpusAgentLogo';
import BottomTab from '../components/BottomTab';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { getCompanyInfo, getOnlineStatus, setOnlineStatus, getUser, logout, getKyc } from '../utils/appState';
import theme from '../theme';

const ProfileScreen: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(getOnlineStatus());
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [brandName, setBrandName] = useState<string>('BRAND NAME');

  useEffect(() => {
    if (isFocused) {
      setBrandName(getCompanyInfo().companyName || 'BRAND NAME');
      setIsOnline(getOnlineStatus());
      // Removed personal details section
    }
  }, [isFocused]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <OpusAgentLogo />
        <Text style={styles.brandName}>{brandName}</Text>
        <View style={styles.topRow}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        {/* Profile photo preview */}
        {getCompanyInfo()?.photo ? (
          <View style={{ alignItems:'center', marginBottom: moderateScale(10) }}>
            <Image source={{ uri: getCompanyInfo().photo }} style={{ width: moderateScale(84), height: moderateScale(84), borderRadius: moderateScale(42) }} />
          </View>
        ) : null}

        {/* Availability is controlled in the card below */}

        <TouchableOpacity style={styles.itemRow} activeOpacity={0.85} onPress={() => navigation.navigate('CompanyInfo')}>
          <View>
            <Text style={styles.itemTitle}>Company Info</Text>
            <Text style={styles.itemDesc}>Edit phone, email, profile picture</Text>
          </View>
          <Text style={styles.chev}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.itemRow} activeOpacity={0.85} onPress={() => navigation.navigate('KYCDetails')}>
          <View>
            <Text style={styles.itemTitle}>KYC & Documents</Text>
            <Text style={[styles.itemDesc, {color: getKyc()?.uploaded ? theme.colors.success : '#ffb020'}]}>{getKyc()?.uploaded ? 'Uploaded' : 'Pending'}</Text>
          </View>
          <Text style={styles.chev}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.itemRow} activeOpacity={0.85} onPress={() => navigation.navigate('BankDetails')}>
          <View>
            <Text style={styles.itemTitle}>Bank Details</Text>
            <Text style={styles.itemDesc}>HDFC Bank ****3456</Text>
          </View>
          <Text style={styles.chev}>›</Text>
        </TouchableOpacity>
        <View style={styles.itemRow}>
          <View>
            <Text style={styles.itemTitle}>Availability</Text>
            <Text style={styles.itemDesc}>You are {isOnline ? 'Online' : 'Offline'}</Text>
          </View>
          <Switch value={isOnline} onValueChange={(v)=>{ setIsOnline(v); setOnlineStatus(v); }} trackColor={{true:theme.colors.success, false:'#6573c3'}} thumbColor={theme.colors.textOnDark} />
        </View>
        <TouchableOpacity style={styles.itemRow} activeOpacity={0.85} onPress={() => navigation.navigate('Security')}>
          <View>
            <Text style={styles.itemTitle}>Security</Text>
            <Text style={styles.itemDesc}>Change password, PIN lock</Text>
          </View>
          <Text style={styles.chev}>›</Text>
        </TouchableOpacity>
        <View style={styles.itemRow}>
          <View>
            <Text style={styles.itemTitle}>Terms & Conditions</Text>
            <Text style={styles.itemDesc}>FAQ, Support, Terms & Privacy</Text>
          </View>
          <Text style={styles.chev}>›</Text>
        </View>

        {/* Removed personal details card */}

        <TouchableOpacity style={styles.logoutBtn} onPress={()=>{ logout(); setIsOnline(false); navigation.navigate('Login'); }}><Text style={styles.logoutText}>Logout</Text></TouchableOpacity>
      </ScrollView>
      <BottomTab active={'Home'} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, padding: moderateScale(20) },
  scrollContent: { paddingBottom: moderateScale(120) },
  topRow: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom: moderateScale(6) },
  logoRow: { flexDirection:'row', alignItems:'center', marginBottom: 0 },
  headerTitle: { fontSize: moderateScale(24), color: theme.colors.textOnDark, fontWeight:'800', marginBottom: 0 },
  brandName: { color: theme.colors.textOnDark, marginTop: moderateScale(12), marginBottom: moderateScale(20), fontSize: moderateScale(28), fontWeight: '700', letterSpacing: moderateScale(1), fontFamily: Platform.OS === 'android' ? 'sans-serif-bold' : undefined },
  headerStatusPill: { alignSelf:'flex-end', marginTop: 0, marginBottom: moderateScale(8), backgroundColor: theme.colors.danger, borderRadius: moderateScale(18), paddingVertical: moderateScale(6), paddingHorizontal: moderateScale(14), minWidth: moderateScale(96), flexDirection:'row', alignItems:'center', columnGap: moderateScale(8) },
  headerStatusOnline: { backgroundColor: theme.colors.success },
  headerStatusOffline: { backgroundColor: theme.colors.danger },
  headerStatusKnob: { width: moderateScale(18), height: moderateScale(18), borderRadius: moderateScale(9), backgroundColor: theme.colors.textOnDark },
  headerStatusText: { color: theme.colors.textOnDark, fontWeight:'700' },
  availabilityRow: { flexDirection:'row', alignItems:'center', justifyContent:'flex-end', marginTop: moderateScale(10), marginBottom: moderateScale(10), columnGap: moderateScale(10) },
  statusPill: { paddingVertical: moderateScale(6), paddingHorizontal: moderateScale(12), borderRadius: moderateScale(16) },
  onlinePill: { backgroundColor: theme.colors.success },
  offlinePill: { backgroundColor: theme.colors.danger },
  statusText: { color: theme.colors.textOnDark, fontWeight:'700' },
  itemRow: { backgroundColor: theme.colors.surface, padding:moderateScale(14), borderRadius:moderateScale(14), marginTop: moderateScale(10), flexDirection:'row', justifyContent:'space-between', alignItems:'center' },
  itemTitle: { color: theme.colors.textDark, fontWeight:'700' },
  itemDesc: { color: theme.colors.textMuted, marginTop: 4 },
  chev: { color: theme.colors.textMuted, fontSize: moderateScale(22), marginLeft: 8 },
  profileCard: { backgroundColor: theme.colors.surface, padding:moderateScale(14), borderRadius:moderateScale(14), marginTop: moderateScale(10) },
  profileTitle: { color: theme.colors.textDark, fontWeight:'800', marginBottom: moderateScale(6) },
  profileField: { color: theme.colors.textMuted, marginTop: 4 },
  profileValue: { color: theme.colors.textDark, fontWeight:'700' },
  logoutBtn: { backgroundColor:'#ffe5e5', padding: moderateScale(14), borderRadius: moderateScale(12), marginTop: moderateScale(16), alignItems:'center' },
  logoutText: { color: theme.colors.danger, fontWeight:'700' },
});

export default ProfileScreen;
