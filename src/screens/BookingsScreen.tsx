import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Platform, FlatList } from 'react-native';
import { useNavigation, useIsFocused, useRoute } from '@react-navigation/native';
import OpusAgentLogo from '../components/OpusAgentLogo';
import { getCompanyInfo, getBookings, setCurrentAssignBooking, getNotifications } from '../utils/appState';
import BottomTab from '../components/BottomTab';
import { moderateScale } from '../utils/responsive';
import { Ionicons } from '@expo/vector-icons';

const BookingsScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const route = useRoute();
  const [brandName, setBrandName] = useState('BRAND NAME');
  const [notificationCount, setNotificationCount] = useState<number>(0);
  const [tab, setTab] = useState<'Active' | 'Upcoming' | 'Completed'>('Active');
  const [bookings, setBookings] = useState<ReturnType<typeof getBookings>>([]);

  useEffect(() => {
    if (isFocused) {
      setBrandName(getCompanyInfo().companyName || 'BRAND NAME');
      setNotificationCount(getNotifications().length);
      setBookings(getBookings());
    }
    // If navigated with a tab param, set it
    const t = (route.params as any)?.tab;
    if (t && (t === 'Active' || t === 'Upcoming' || t === 'Completed')) setTab(t);
  }, [isFocused, route.params]);

  const activeList = useMemo(() => bookings.filter(b => b.status === 'Unassigned' || b.status === 'New' || b.status === 'Assigned' || b.status === 'InProgress'), [bookings]);
  const completedList = useMemo(() => bookings.filter(b => b.status === 'Completed' || b.status === 'Cancelled'), [bookings]);

  const renderActiveItem = ({ item: b }) => (
    <View key={b.id} style={[styles.jobCard, styles.cardShadow]}>
      <View style={{flex:1}}>
        <Text style={styles.jobTitle}>{b.customerName}</Text>
        <Text style={styles.jobMeta}>{b.location}   •   {b.serviceName}</Text>
        <Text style={styles.jobMeta}>{b.amount}   •   <Text style={styles.greenTag}>{b.status === 'InProgress' ? 'Accepted' : (b.status === 'Assigned' ? 'Assigned' : 'New')}</Text></Text>
      </View>
      {b.status === 'Assigned' || b.status === 'InProgress' ? (
        <View style={styles.assignedBtn}><Text style={styles.assignedBtnText}>Assigned</Text></View>
      ) : (
        <TouchableOpacity style={styles.assignBtnRed} activeOpacity={0.85} onPress={() => { setCurrentAssignBooking(b.id); navigation.navigate('AvailablePartners', { bookingId: b.id }); }}>
          <Text style={styles.assignBtnRedText}>Assign partner</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderCompletedItem = ({ item: b }) => (
    <View key={b.id} style={[styles.jobCard, styles.cardShadow]}>
      <View style={{flex:1}}>
        <Text style={styles.jobTitle}>{b.customerName}</Text>
        <Text style={styles.jobMeta}>{b.location}   •   {b.serviceName}</Text>
        <Text style={styles.jobMeta}>₹{String(b.amount).replace(/[^0-9.]/g,'') || b.amount}   •   <Text style={b.status === 'Completed' ? styles.greenTag : styles.redTag}>{b.status === 'Completed' ? 'Completed' : 'Cancelled'}</Text></Text>
      </View>
      {b.status === 'Completed' ? (
        <Ionicons name="checkmark-circle" size={moderateScale(24)} color="#26e07f" />
      ) : (
        <Ionicons name="close-circle" size={moderateScale(24)} color="#ff3b30" />
      )}
    </View>
  );

  const renderUpcoming = () => (
    <></>
  );

  const EmptyActive = () => (
    <View style={{ paddingVertical: moderateScale(24), alignItems:'center' }}>
      <Ionicons name="briefcase-outline" size={moderateScale(36)} color="#cfe0ff" />
      <Text style={{ color:'#cfe0ff', marginTop: moderateScale(8), fontWeight:'700' }}>No active bookings</Text>
      <Text style={{ color:'#9CA3AF', marginTop: moderateScale(4) }}>Assign a partner to start</Text>
    </View>
  );

  const EmptyCompleted = () => (
    <View style={{ paddingVertical: moderateScale(24), alignItems:'center' }}>
      <Ionicons name="checkmark-done-circle-outline" size={moderateScale(36)} color="#cfe0ff" />
      <Text style={{ color:'#cfe0ff', marginTop: moderateScale(8), fontWeight:'700' }}>No completed or cancelled jobs yet</Text>
      <Text style={{ color:'#9CA3AF', marginTop: moderateScale(4) }}>Completed and cancelled jobs will appear here</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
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
            <TouchableOpacity onPress={() => navigation.navigate('Profile')} activeOpacity={0.7}>
              <View style={styles.avatarDot} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <Text style={styles.brandName}>{brandName}</Text>

      {/* Segmented control */}
      <View style={styles.segment}>
        <TouchableOpacity style={[styles.segmentBtn, tab==='Active' && styles.segmentActive]} onPress={()=>setTab('Active')} activeOpacity={0.8}>
          <Text style={[styles.segmentItem, tab==='Active' && styles.segmentItemActive]}>Active</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.segmentBtn, tab==='Upcoming' && styles.segmentActive]} onPress={()=>setTab('Upcoming')} activeOpacity={0.8}>
          <Text style={[styles.segmentItem, tab==='Upcoming' && styles.segmentItemActive]}>Upcoming</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.segmentBtn, tab==='Completed' && styles.segmentActive]} onPress={()=>setTab('Completed')} activeOpacity={0.8}>
          <Text style={[styles.segmentItem, tab==='Completed' && styles.segmentItemActive]}>Completed</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tab==='Active' ? activeList : tab==='Upcoming' ? [] : completedList}
        keyExtractor={(item) => item.id}
        renderItem={tab==='Active' ? renderActiveItem : tab==='Upcoming' ? undefined : renderCompletedItem}
        ListEmptyComponent={tab==='Active' ? EmptyActive : tab==='Upcoming' ? (
          <View style={{ paddingVertical: moderateScale(24), alignItems:'center' }}>
            <Ionicons name="calendar-outline" size={moderateScale(36)} color="#cfe0ff" />
            <Text style={{ color:'#cfe0ff', marginTop: moderateScale(8), fontWeight:'700' }}>No upcoming bookings</Text>
            <Text style={{ color:'#9CA3AF', marginTop: moderateScale(4) }}>Scheduled jobs will appear here</Text>
          </View>
        ) : EmptyCompleted}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        initialNumToRender={6}
        windowSize={10}
        maxToRenderPerBatch={8}
        updateCellsBatchingPeriod={50}
        contentInsetAdjustmentBehavior={Platform.OS === 'ios' ? 'automatic' : 'never'}
      />
      <BottomTab active={'Bookings'} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1960', padding: moderateScale(20) },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: moderateScale(16) },
  topRightSection: { flexDirection: 'column', alignItems: 'flex-end', marginRight: moderateScale(12) },
  topRowIcons: { flexDirection: 'row', alignItems: 'center', marginBottom: moderateScale(8) },
  logo: { fontSize: moderateScale(28), color: '#ffffff', fontWeight: '800' },
  logoSub: { fontSize: moderateScale(16), fontWeight: '600' },
  avatarDot: { width: moderateScale(32), height: moderateScale(32), borderRadius: moderateScale(16), backgroundColor: '#e6e8ff' },
  bellWrap: { width: moderateScale(32), height: moderateScale(32), borderRadius: moderateScale(16), backgroundColor:'#13235d', alignItems:'center', justifyContent:'center', marginRight: moderateScale(12), position:'relative' },
  badge: { position:'absolute', top:-6, right:-6, backgroundColor:'#3B5BFD', borderRadius: 8, paddingHorizontal:5, paddingVertical:1 },
  badgeText: { color:'#ffffff', fontSize:10, fontWeight:'700' },
  brandName: { color: '#ffffff', marginTop: moderateScale(12), marginBottom: moderateScale(20), fontSize: moderateScale(28), fontWeight: '700', letterSpacing: moderateScale(1), fontFamily: Platform.OS === 'android' ? 'sans-serif-bold' : undefined },
  
  segment: { flexDirection: 'row', backgroundColor: '#1a2a6b', borderRadius: moderateScale(12), marginTop: moderateScale(16), padding: moderateScale(4) },
  segmentBtn: { flex:1, borderRadius: moderateScale(8) },
  segmentItem: { color: '#cfe0ff', paddingVertical: moderateScale(10), width: '100%', textAlign: 'center', fontWeight:'600' },
  segmentItemActive: { color:'#0b1960' },
  segmentActive: { backgroundColor: '#e6e8ff' },
  content: { paddingBottom: moderateScale(120) },
  jobCard: { backgroundColor: '#ffffff', padding: moderateScale(14), borderRadius: moderateScale(14), marginBottom: 12, flexDirection: 'row', alignItems: 'center' },
  jobTitle: { color: '#111827', fontWeight: '700', fontSize: 16 },
  jobMeta: { color: '#6B7280', marginTop: 4 },
  greenTag: { color: '#0ed47a', fontWeight: '700' },
  redTag: { color: '#ff8c8c', fontWeight: '700' },
  primaryBtn: { backgroundColor: '#3b5bfd', paddingVertical: moderateScale(10), paddingHorizontal: moderateScale(14), borderRadius: moderateScale(12) },
  primaryBtnText: { color: '#ffffff', fontWeight: '700' },
  assignBtnRed: { backgroundColor:'#3b5bfd', paddingVertical: moderateScale(10), paddingHorizontal: moderateScale(14), borderRadius: moderateScale(12) },
  assignBtnRedText: { color:'#ffffff', fontWeight:'900' },
  assignedBtn: { backgroundColor:'#26e07f', paddingVertical: moderateScale(10), paddingHorizontal: moderateScale(14), borderRadius: moderateScale(12) },
  assignedBtnText: { color:'#0b1960', fontWeight:'900' },
  secondaryBtn: { backgroundColor: '#3b5bfd', paddingVertical: moderateScale(10), paddingHorizontal: moderateScale(14), borderRadius: moderateScale(12) },
  secondaryBtnText: { color:'#ffffff', fontWeight:'700' },
  cardShadow: { shadowColor:'#000', shadowOpacity:0.08, shadowRadius:8, shadowOffset:{ width:0, height:4 }, elevation:2 },
});

export default BookingsScreen;
