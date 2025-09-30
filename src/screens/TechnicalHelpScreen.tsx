import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import OpusAgentLogo from '../components/OpusAgentLogo';
import { getCompanyInfo, getNotifications } from '../utils/appState';
import { moderateScale } from '../utils/responsive';
import BackButton from '../components/BackButton';

const TechnicalHelpScreen = () => {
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

      {/* Title Row */}
      <View style={styles.headerRow}>
        <BackButton style={styles.backDot} color={'#ffffff'} size={16} />
        <Text style={styles.pageTitle}>Technical help</Text>
      </View>

      {/* Content */}
      <View style={styles.accordion}>
        <TouchableOpacity style={styles.accHeader} onPress={() => setOpen(open === 'one' ? '' : 'one')}>
          <Text style={styles.accTitle}>App crashing or freezing</Text>
          <Text style={styles.chev}>▾</Text>
        </TouchableOpacity>
        {open === 'one' && <View style={styles.accBody}><Text style={styles.accBodyText}>Try reinstall; share crash time for quicker help.</Text></View>}
      </View>
      <View style={styles.accordion}>
        <TouchableOpacity style={styles.accHeader} onPress={() => setOpen(open === 'two' ? '' : 'two')}>
          <Text style={styles.accTitle}>GPS/location not updating</Text>
          <Text style={styles.chev}>▾</Text>
        </TouchableOpacity>
        {open === 'two' && <View style={styles.accBody}><Text style={styles.accBodyText}>Ensure location permissions are on; we’ll verify backend.</Text></View>}
      </View>
      <View style={styles.accordion}>
        <TouchableOpacity style={styles.accHeader} onPress={() => setOpen(open === 'three' ? '' : 'three')}>
          <Text style={styles.accTitle}>Notifications not received for jobs</Text>
          <Text style={styles.chev}>▾</Text>
        </TouchableOpacity>
        {open === 'three' && <View style={styles.accBody}><Text style={styles.accBodyText}>Check notification settings; we’ll check tokens.</Text></View>}
      </View>
      <View style={styles.accordion}>
        <TouchableOpacity style={styles.accHeader} onPress={() => setOpen(open === 'four' ? '' : 'four')}>
          <Text style={styles.accTitle}>Others</Text>
          <Text style={styles.chev}>▾</Text>
        </TouchableOpacity>
        {open === 'four' && <View style={styles.accBody}><Text style={styles.accBodyText}>Describe your technical issue in the ticket.</Text></View>}
      </View>
      <TouchableOpacity style={styles.raiseButton} onPress={() => navigation.navigate('RaiseTicket')}>
        <Text style={styles.raiseText}>Raise a Ticket</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1960', padding: moderateScale(20) },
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

export default TechnicalHelpScreen;
