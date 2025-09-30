import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import BottomTab from '../components/BottomTab';
import OpusAgentLogo from '../components/OpusAgentLogo';
import { getCompanyInfo, getNotifications } from '../utils/appState';
import { moderateScale } from '../utils/responsive';
import BackButton from '../components/BackButton';

const PaymentIssuesScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [open, setOpen] = useState('one');
  const [brandName, setBrandName] = useState('BRAND NAME');
  const [notificationCount, setNotificationCount] = useState<number>(0);

  useEffect(() => {
    if (isFocused) {
      setBrandName(getCompanyInfo().companyName || 'BRAND NAME');
      setNotificationCount(getNotifications().length);
    }
  }, [isFocused]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Section */}
      <View style={styles.topRow}>
        <OpusAgentLogo />
        <View style={styles.topRightSection}>
          <View style={styles.topRowIcons}>
            <TouchableOpacity style={styles.bellWrap} onPress={() => navigation.navigate('Notifications')} activeOpacity={0.85}>
              <Ionicons name="notifications" size={moderateScale(18)} color="#ffffff" />
              {notificationCount > 0 ? (
                <View style={styles.badge}><Text style={styles.badgeText}>{notificationCount > 99 ? '99+' : String(notificationCount)}</Text></View>
              ) : null}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
              <View style={styles.avatarDot} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <Text style={styles.brandName}>{brandName}</Text>

      {/* Page Title */}
      <View style={styles.headerRow}>
        <BackButton style={styles.backDot} color={'#ffffff'} size={16} />
        <Text style={styles.pageTitle}>Payment issues</Text>
      </View>

      {/* Content */}
      <View style={styles.accordion}>
        <TouchableOpacity style={styles.accHeader} onPress={() => setOpen(open === 'one' ? '' : 'one')}>
          <Text style={styles.accTitle}>My payout is delayed</Text>
          <Text style={styles.chev}>▾</Text>
        </TouchableOpacity>
        {open === 'one' && <View style={styles.accBody}><Text style={styles.accBodyText}>We’ll help verify your payout status and expedite if needed.</Text></View>}
      </View>
      <View style={styles.accordion}>
        <TouchableOpacity style={styles.accHeader} onPress={() => setOpen(open === 'two' ? '' : 'two')}>
          <Text style={styles.accTitle}>Wallet balance not updated</Text>
          <Text style={styles.chev}>▾</Text>
        </TouchableOpacity>
        {open === 'two' && <View style={styles.accBody}><Text style={styles.accBodyText}>Share the job ID and we’ll reconcile your wallet.</Text></View>}
      </View>
      <View style={styles.accordion}>
        <TouchableOpacity style={styles.accHeader} onPress={() => setOpen(open === 'three' ? '' : 'three')}>
          <Text style={styles.accTitle}>Bank transfer failed</Text>
          <Text style={styles.chev}>▾</Text>
        </TouchableOpacity>
        {open === 'three' && <View style={styles.accBody}><Text style={styles.accBodyText}>We’ll check with the payment gateway and retry.</Text></View>}
      </View>
      <View style={styles.accordion}>
        <TouchableOpacity style={styles.accHeader} onPress={() => setOpen(open === 'four' ? '' : 'four')}>
          <Text style={styles.accTitle}>Others</Text>
          <Text style={styles.chev}>▾</Text>
        </TouchableOpacity>
        {open === 'four' && <View style={styles.accBody}><Text style={styles.accBodyText}>Describe your payment issue in the ticket.</Text></View>}
      </View>
      <TouchableOpacity style={styles.raiseButton} onPress={() => navigation.navigate('RaiseTicket')}>
        <Text style={styles.raiseText}>Raise a Ticket</Text>
      </TouchableOpacity>
      <BottomTab active={'Support'} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1960', padding: moderateScale(20), paddingBottom: moderateScale(120) },
  // New header styles
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: moderateScale(8) },
  topRightSection: { flexDirection: 'column', alignItems: 'flex-end', marginRight: moderateScale(12) },
  topRowIcons: { flexDirection: 'row', alignItems: 'center' },
  bellWrap: { width: moderateScale(32), height: moderateScale(32), borderRadius: moderateScale(16), backgroundColor:'#13235d', alignItems:'center', justifyContent:'center', marginRight: moderateScale(12), position:'relative' },
  badge: { position:'absolute', top:-6, right:-6, backgroundColor:'#ff3b30', borderRadius: 8, paddingHorizontal:5, paddingVertical:1 },
  badgeText: { color:'#ffffff', fontSize:10, fontWeight:'700' },
  avatarDot: { width: moderateScale(32), height: moderateScale(32), borderRadius: moderateScale(16), backgroundColor: '#e6e8ff' },
  brandName: { color: '#ffffff', marginTop: moderateScale(12), marginBottom: moderateScale(20), fontSize: moderateScale(28), fontWeight: '700', letterSpacing: moderateScale(1), fontFamily: Platform.OS === 'android' ? 'sans-serif-bold' : undefined },

  headerRow: { flexDirection:'row', alignItems:'center', marginBottom: 12 },
  backDot: { width: moderateScale(34), height: moderateScale(34), borderRadius: moderateScale(17), backgroundColor:'#3b5bfd', alignItems:'center', justifyContent:'center' },
  pageTitle: { color:'#ffffff', fontWeight:'700', fontSize:18, marginLeft: 10 },
  accordion: { backgroundColor:'#0f2374', borderRadius: moderateScale(12), marginBottom: 12 },
  accHeader: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', paddingHorizontal: moderateScale(14), paddingVertical: moderateScale(16) },
  accTitle: { color:'#ffffff', fontWeight:'600' },
  chev: { color:'#cfe0ff' },
  accBody: { paddingHorizontal: moderateScale(14), paddingBottom: moderateScale(14) },
  accBodyText: { color:'#cfe0ff' },
  raiseButton: { backgroundColor: '#3b5bfd', padding: moderateScale(16), borderRadius: moderateScale(12), width: '100%', alignItems: 'center', marginTop: 10 },
  raiseText: { color: '#FFF', fontWeight: 'bold' },
});

export default PaymentIssuesScreen;
