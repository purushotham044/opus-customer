import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Dimensions, Modal, Animated, Easing, Image, Platform } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import BottomTab from '../components/BottomTab';
import { moderateScale } from '../utils/responsive';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import OpusAgentLogo from '../components/OpusAgentLogo';
import { getCompanyInfo, getOnlineStatus, setOnlineStatus, recordJobAccepted, recordJobRequest, getStats, getSelectedSector, getBookings, addBooking, clearFakeBookings, clearAllBookings, getEarningsSummary, completeBooking, pushNotification, getNotifications } from '../utils/appState';

const DashboardScreen: React.FC = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [brandName, setBrandName] = useState<string>('BRAND NAME');
  const [isOnline, setIsOnline] = useState<boolean>(getOnlineStatus());
  const [showGoOnlinePrompt, setShowGoOnlinePrompt] = useState<boolean>(false);
  const [hasActiveBooking, setHasActiveBooking] = useState<boolean>(false);
  const [todayEarnings, setTodayEarnings] = useState<number>(0);
  const [todayCompletedCount, setTodayCompletedCount] = useState<number>(0);
  const [weeklyAmount, setWeeklyAmount] = useState<number>(0);
  const [acceptancePct, setAcceptancePct] = useState<number>(0);
  const [notificationCount, setNotificationCount] = useState<number>(getNotifications().length);
  const offlineNoticeY = useRef(new Animated.Value(-140)).current;
  const [offlineNoticeVisible, setOfflineNoticeVisible] = useState<boolean>(false);
  const { width } = Dimensions.get('window');
  const horizontalPadding = moderateScale(20);
  const gap = moderateScale(12);
  const tileWidth = Math.floor((width - horizontalPadding * 2 - gap * 2));
  const singleTileWidth = Math.floor(tileWidth / 3);
  const quickThirdWidth = Math.floor((width - horizontalPadding * 2 - gap * 2) / 3);
  const quickHalfWidth = Math.floor((width - horizontalPadding * 2 - gap) / 2);

  useEffect(() => {
    if (isFocused) {
      setBrandName(getCompanyInfo().companyName || 'BRAND NAME');
      // Sync online status whenever this screen regains focus
      setIsOnline(getOnlineStatus());
      // Simulate a new incoming job request for the banner card
      recordJobRequest();
      const active = getBookings().some(b => b.status === 'Assigned' || b.status === 'InProgress');
      setHasActiveBooking(active);
      const es = getEarningsSummary();
      setTodayEarnings(es.todayAmount);
      setTodayCompletedCount(es.todayCompletedCount);
      setWeeklyAmount(es.weeklyAmount);
      setAcceptancePct(es.acceptancePct);
      setNotificationCount(getNotifications().length);
    }
  }, [isFocused]);

  const showOfflineNotice = () => {
    setOfflineNoticeVisible(true);
    Animated.timing(offlineNoticeY, { toValue: 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    // Auto-hide after 3 seconds
    setTimeout(() => {
      Animated.timing(offlineNoticeY, { toValue: -80, duration: 200, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => setOfflineNoticeVisible(false));
    }, 3000);
  };

  const handleAcceptJob = () => {
    if (isOnline) {
      recordJobAccepted();
      navigation.navigate('Bookings');
    } else {
      // brief notification and a modal for clear action
      showOfflineNotice();
      setShowGoOnlinePrompt(true);
    }
  };

  const addFakeRequest = () => {
    // Allow creating a fake request even when offline for testing
    addBooking({
      customerName: 'Test User',
      location: 'Demo Area',
      serviceName: 'Demo Service',
      amount: '₹500',
      paymentMode: 'Paid Online',
      // Start as unassigned so you can test assignment flow
      status: 'Unassigned',
    });
    pushNotification({ type: 'order', title: 'New service request', sub: 'Demo Service • Demo Area' });
    setHasActiveBooking(true);
    setNotificationCount(getNotifications().length);
    navigation.navigate('Bookings', { tab: 'Active' });
  };

  const clearFakeBooking = () => {
    clearFakeBookings();
    setHasActiveBooking(false);
    navigation.navigate('Bookings', { tab: 'Active' });
  };

  const clearAll = () => {
    clearAllBookings();
    setHasActiveBooking(false);
    navigation.navigate('Bookings', { tab: 'Active' });
  };

  const completeLatest = () => {
    const actives = getBookings().filter(b => b.status === 'Assigned' || b.status === 'InProgress');
    const target = actives[0] || getBookings()[0];
    if (target) {
      completeBooking(target.id);
      const es = getEarningsSummary();
      setTodayEarnings(es.todayAmount);
      setTodayCompletedCount(es.todayCompletedCount);
      setWeeklyAmount(es.weeklyAmount);
      setAcceptancePct(es.acceptancePct);
      const active = getBookings().some(b => b.status === 'Assigned' || b.status === 'InProgress');
      setHasActiveBooking(active);
      navigation.navigate('Bookings', { tab: 'Completed' });
    }
  };

  return (
    <LinearGradient colors={["#0A0F4A", "#001973"]} start={{x:0,y:0}} end={{x:0,y:1}} style={styles.gradientBg}>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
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
                  {getCompanyInfo()?.photo ? (
                    <Image source={{ uri: getCompanyInfo().photo }} style={styles.avatarImg} />
                  ) : (
                    <View style={styles.avatarDot} />
                  )}
                </TouchableOpacity>
              </View>
              <TouchableOpacity 
                style={styles.onlineToggle}
                onPress={() => { 
                  const next = !isOnline; 
                  setIsOnline(next); 
                  setOnlineStatus(next);
                  // Show feedback when going online
                  if (next) {
                    // You could add a toast notification here
                    console.log('Now accepting new service requests');
                  } else {
                    console.log('No longer accepting new service requests');
                  }
                }}
                activeOpacity={0.8}
              >
                <View style={[
                  styles.onlineTogglePill,
                  isOnline ? styles.onlineTogglePillOnline : styles.onlineTogglePillOffline
                ]}>
                  <Text style={styles.onlineToggleText}>
                    {isOnline ? 'Online' : 'Offline'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.brandName}>{brandName}</Text>

          <View style={[styles.earningsCardWhite, styles.cardShadow]}>
            <View style={{flex:1}}>
              <Text style={styles.cardTitleDark}>Today's Earnings</Text>
              <Text style={styles.cardAmountBlue}>₹{todayEarnings}</Text>
              <Text style={styles.cardMetaDark}>{todayCompletedCount} Jobs Completed</Text>
            </View>
            <TouchableOpacity style={styles.walletCircle} onPress={() => navigation.navigate('Earnings')} activeOpacity={0.85}>
              <Ionicons name="wallet-outline" size={moderateScale(22)} color="#ffffff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Earnings')} style={styles.viewDetailsInside}><Text style={styles.viewDetailsDark}>View details  →</Text></TouchableOpacity>
          </View>

          <Text style={styles.sectionHeader}>Performance Insights</Text>
          <View style={[styles.insightsRow, { columnGap: gap }]}>
            <TouchableOpacity style={[styles.tile, styles.cardShadow, { width: singleTileWidth }]} activeOpacity={0.85} onPress={() => navigation.navigate('WeeklyChart', { mode: 'weekly', weeklyData: [weeklyAmount], weeklyLabels: ['This Week'], maxYWeekly: Math.max(1000, weeklyAmount), titleWeekly: 'Weekly Earnings', monthlyData: [weeklyAmount], monthlyLabels: ['This Month'], maxYMonthly: Math.max(1000, weeklyAmount), titleMonthly: 'Monthly Breakdown' })}>
              <Ionicons name="pulse-outline" size={moderateScale(22)} color="#3B5BFD" />
              <Text style={styles.tileValue}>₹{weeklyAmount}</Text>
              <Text style={styles.tileLabel}>Weekly</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tile, styles.cardShadow, { width: singleTileWidth }]} activeOpacity={0.85} onPress={() => {
              // Build acceptance rate data for last 7 days and weekly (month)
              const list = getBookings();
              const now = new Date();
              const weeklyLabels: string[] = [];
              const weeklyData: number[] = [];
              const isSameDay = (a: Date, b: Date) => a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();
              for (let i = 6; i >= 0; i -= 1) {
                const d = new Date(now);
                d.setDate(now.getDate() - i);
                weeklyLabels.push(d.toLocaleDateString(undefined, { weekday: 'short' }));
                const dayList = list.filter(b => b.createdAt && isSameDay(new Date(b.createdAt), d));
                const total = dayList.length;
                const accepted = dayList.filter(b => b.status === 'Assigned' || b.status === 'InProgress' || b.status === 'Completed').length;
                weeklyData.push(total ? Math.round((accepted/total)*100) : 0);
              }

              // Monthly: acceptance per week in current month (4-5 buckets)
              const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
              const endOfMonth = new Date(now.getFullYear(), now.getMonth()+1, 0);
              const monthlyData: number[] = [];
              const monthlyLabels: string[] = [];
              let cursor = new Date(startOfMonth);
              let w = 1;
              while (cursor <= endOfMonth) {
                const weekStart = new Date(cursor);
                const weekEnd = new Date(cursor);
                weekEnd.setDate(weekEnd.getDate()+6);
                if (weekEnd > endOfMonth) weekEnd.setTime(endOfMonth.getTime());
                const inWeek = list.filter(b => {
                  const ts = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                  return ts >= weekStart.getTime() && ts <= weekEnd.getTime();
                });
                const totalW = inWeek.length;
                const acceptedW = inWeek.filter(b => b.status === 'Assigned' || b.status === 'InProgress' || b.status === 'Completed').length;
                monthlyData.push(totalW ? Math.round((acceptedW/totalW)*100) : 0);
                monthlyLabels.push(`Week ${w}`);
                cursor.setDate(cursor.getDate()+7);
                w += 1;
              }

              navigation.navigate('WeeklyChart', {
                mode: 'weekly',
                weeklyData,
                weeklyLabels,
                monthlyData,
                monthlyLabels,
                maxYWeekly: 100,
                titleWeekly: 'Acceptance Rate (%)',
                titleMonthly: 'Monthly Acceptance Rate',
              });
            }}>
              <Ionicons name="checkmark-done-outline" size={moderateScale(22)} color="#3B5BFD" />
              <Text style={styles.tileValue}>{acceptancePct}%</Text>
              <Text style={styles.tileLabel}>Acceptance</Text>
            </TouchableOpacity>
            <View style={[styles.tile, styles.cardShadow, { width: singleTileWidth }] }>
              <Ionicons name="star" size={moderateScale(22)} color="#F5B700" />
              <Text style={styles.tileValue}>4.7/5</Text>
              <Text style={styles.tileLabel}>Rating</Text>
            </View>
          </View>

          <View style={[styles.quickRow, { columnGap: gap }]}>
            <TouchableOpacity style={[styles.quickBoxWhite, styles.cardShadow, { width: quickHalfWidth }]} onPress={() => {
              const sector = (getSelectedSector?.() as 'home' | 'healthcare' | 'automobile' | 'appliance') || 'home';
              navigation.navigate('AddNewService', { root: sector, lockRoot: true });
            }} activeOpacity={0.85}>
              <View style={styles.quickBoxCol}>
                <View style={styles.quickIconXl}><Ionicons name="add" size={moderateScale(24)} color="#ffffff" /></View>
                <Text numberOfLines={2} style={styles.quickTextXl}>Add services</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickBoxWhite, styles.cardShadow, { width: quickHalfWidth }]} onPress={() => navigation.navigate('EmployeeDetails')} activeOpacity={0.85}>
              <View style={styles.quickBoxCol}>
                <View style={styles.quickIconXl}><Ionicons name="people-outline" size={moderateScale(22)} color="#ffffff" /></View>
                <Text numberOfLines={2} style={styles.quickTextXl}>Employee Details</Text>
              </View>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionHeader}>Active jobs {hasActiveBooking ? <Text style={styles.acceptedPill}>Accepted</Text> : null}</Text>
          {getBookings().filter(b => b.status === 'Unassigned' || b.status === 'New' || b.status === 'Assigned' || b.status === 'InProgress').map(b => (
            <View key={b.id} style={[styles.jobCardWhite, styles.cardShadow]}>
              <View style={{flex:1}}>
                <Text style={styles.jobTitleDark}>{b.customerName}</Text>
                <View style={{flexDirection:'row', alignItems:'center', marginTop: moderateScale(6)}}>
                  <Ionicons name="location-outline" size={moderateScale(14)} color="#6B7280" />
                  <Text style={styles.jobMetaDark}> {b.location}</Text>
                  <Text style={styles.dotSep}>  ·  </Text>
                  <Text style={styles.linkBlue}>{b.serviceName}</Text>
                </View>
                <View style={{flexDirection:'row', alignItems:'center', marginTop: moderateScale(8)}}>
                  <Text style={styles.jobMetaDark}>{b.amount}</Text>
                  <Text style={styles.dotSep}>  ·  </Text>
                  <View style={styles.greenTag}><Text style={styles.greenTagText}>{b.paymentMode}</Text></View>
                </View>
              </View>
              {b.status === 'Assigned' || b.status === 'InProgress' ? (
                <TouchableOpacity style={styles.assignedBtn} onPress={() => navigation.navigate('Bookings', { tab: 'Active' })} activeOpacity={0.85}>
                  <Text style={styles.assignedBtnText}>Assigned</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity 
                  style={[styles.assignBtnRed, !isOnline && styles.disabledBtn]} 
                  onPress={() => { 
                    if (!isOnline) {
                      setShowGoOnlinePrompt(true);
                      return;
                    }
                    navigation.navigate('Bookings', { tab: 'Active' }); 
                  }} 
                  activeOpacity={0.85}
                  disabled={!isOnline}
                >
                  <Text style={[styles.assignBtnRedText, !isOnline && styles.disabledBtnText]}>
                    {isOnline ? 'Assign' : 'Go Online'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
          <View style={[styles.devRow, { marginTop: moderateScale(16), marginBottom: moderateScale(8) }]}>
            <TouchableOpacity style={styles.devBtn} onPress={addFakeRequest} activeOpacity={0.85}>
              <Text style={styles.devBtnText}>request</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devBtn} onPress={clearFakeBooking} activeOpacity={0.85}>
              <Text style={styles.devBtnText}>clear</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devBtn} onPress={clearAll} activeOpacity={0.85}>
              <Text style={styles.devBtnText}>all</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devBtn} onPress={completeLatest} activeOpacity={0.85}>
              <Text style={styles.devBtnText}>complete</Text>
            </TouchableOpacity>
          </View>
          {/* Offline notice banner */}
          {offlineNoticeVisible ? (
            <Animated.View style={[styles.noticeBanner, { transform: [{ translateY: offlineNoticeY }] }]}> 
              <View style={styles.noticeHeaderRow}>
                <Ionicons name="cloud-offline" size={moderateScale(26)} color="#ffffff" />
                <Text style={styles.noticeTitle}>You are offline</Text>
              </View>
              <Text style={styles.noticeSub}>Switch to Online to accept jobs and continue receiving new requests.</Text>
              <View style={styles.noticeActionsRow}>
                <TouchableOpacity style={styles.noticeBtnOutline} onPress={() => setOfflineNoticeVisible(false)}>
                  <Text style={styles.noticeBtnOutlineText}>Not now</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.noticeBtnFill} onPress={() => { setOnlineStatus(true); setIsOnline(true); }}>
                  <Text style={styles.noticeBtnFillText}>Go Online</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          ) : null}

        </ScrollView>
        <BottomTab active={'Home'} />
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBg: { flex:1 },
  container: { flex: 1, padding: moderateScale(20) },
  scrollContent: { paddingBottom: moderateScale(120), paddingTop: moderateScale(10) },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: moderateScale(16) },
  topRightSection: { flexDirection: 'column', alignItems: 'flex-end', marginRight: moderateScale(12) },
  topRowIcons: { flexDirection: 'row', alignItems: 'center', marginBottom: moderateScale(8) },
  logo: { fontSize: moderateScale(28), color: '#ffffff', fontWeight: '800' },
  logoSub: { fontSize: moderateScale(16), fontWeight: '600' },
  bellWrap: { width: moderateScale(32), height: moderateScale(32), borderRadius: moderateScale(16), backgroundColor:'#13235d', alignItems:'center', justifyContent:'center', marginRight: moderateScale(12), position:'relative' },
  badge: { position:'absolute', top:-6, right:-6, backgroundColor:'#3B5BFD', borderRadius: 8, paddingHorizontal:5, paddingVertical:1 },
  badgeText: { color:'#ffffff', fontSize:10, fontWeight:'700' },
  onlineToggle: { },
  onlineTogglePill: { paddingVertical: moderateScale(6), paddingHorizontal: moderateScale(12), borderRadius: moderateScale(16) },
  onlineTogglePillOnline: { backgroundColor: '#26e07f' },
  onlineTogglePillOffline: { backgroundColor: '#ff3b30' },
  onlineToggleText: { color: '#ffffff', fontSize: moderateScale(12), fontWeight: '700' },
  disabledBtn: { backgroundColor: '#E5E7EB', opacity: 0.6 },
  disabledBtnText: { color: '#9CA3AF' },
  avatarDot: { width: moderateScale(32), height: moderateScale(32), borderRadius: moderateScale(16), backgroundColor: '#e6e8ff' },
  avatarImg: { width: moderateScale(32), height: moderateScale(32), borderRadius: moderateScale(16) },
  brandName: { color: '#ffffff', marginTop: moderateScale(12), marginBottom: moderateScale(20), fontSize: moderateScale(28), fontWeight: '700', letterSpacing: moderateScale(1), fontFamily: Platform.OS === 'android' ? 'sans-serif-bold' : undefined },
  earningsCardWhite: { backgroundColor:'#ffffff', borderRadius: moderateScale(16), padding: moderateScale(20), flexDirection:'row', alignItems:'center', marginBottom: moderateScale(20) },
  cardTitleDark: { color: '#111827', fontWeight:'600' },
  cardAmountBlue: { color: '#3B5BFD', fontSize: moderateScale(28), fontWeight: '800', marginTop: moderateScale(8) },
  cardMetaDark: { color: '#374151', marginTop: moderateScale(6) },
  walletCircle: { width: moderateScale(44), height: moderateScale(44), borderRadius: moderateScale(22), backgroundColor:'#3B5BFD', alignItems:'center', justifyContent:'center' },
  viewDetailsInside: { position:'absolute', right: moderateScale(16), bottom: moderateScale(12) },
  viewDetailsDark: { color:'#3B5BFD', fontWeight:'700' },
  sectionHeader: { color: '#ffffff', fontWeight: '700', marginTop: moderateScale(8), marginBottom: moderateScale(16), fontSize: moderateScale(18) },
  acceptedPill: { color:'#26e07f', fontWeight:'800' },
  devRow: { flexDirection:'row', justifyContent:'flex-end', marginTop: moderateScale(8) },
  devBtn: { borderWidth:1, borderColor:'#3B5BFD', paddingVertical: moderateScale(6), paddingHorizontal: moderateScale(10), borderRadius: moderateScale(10), backgroundColor:'#0b1f66' },
  devBtnText: { color:'#baccff', fontWeight:'700', fontSize: moderateScale(12) },
  insightsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: moderateScale(24) },
  tile: { backgroundColor:'#ffffff', borderRadius: moderateScale(16), padding: moderateScale(16), width:'31%', alignItems:'flex-start' },
  tileValue: { color:'#111827', fontWeight:'700', marginTop: moderateScale(12) },
  tileLabel: { color:'#6B7280', marginTop: moderateScale(8) },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: moderateScale(24) },
  quickBoxWhite: { backgroundColor:'#ffffff', borderRadius: moderateScale(12), padding: moderateScale(10) },
  quickBoxRow: { flexDirection:'row', alignItems:'center' },
  quickBoxCol: { alignItems:'center' },
  quickIcon: { width: moderateScale(36), height: moderateScale(36), borderRadius: moderateScale(18), backgroundColor:'#3B5BFD', alignItems:'center', justifyContent:'center', marginBottom: moderateScale(6) },
  quickIconSmall: { width: moderateScale(28), height: moderateScale(28), borderRadius: moderateScale(14), backgroundColor:'#3B5BFD', alignItems:'center', justifyContent:'center', marginBottom: moderateScale(4) },
  quickIconLarge: { width: moderateScale(36), height: moderateScale(36), borderRadius: moderateScale(18), backgroundColor:'#3B5BFD', alignItems:'center', justifyContent:'center', marginBottom: moderateScale(6) },
  quickIconXl: { width: moderateScale(44), height: moderateScale(44), borderRadius: moderateScale(22), backgroundColor:'#3B5BFD', alignItems:'center', justifyContent:'center', marginBottom: moderateScale(8) },
  quickTextDark: { color:'#111827', fontWeight: '600', marginLeft: moderateScale(6), maxWidth: moderateScale(90), fontSize: moderateScale(12) },
  quickTextLarge: { color:'#111827', fontWeight: '700', marginLeft: moderateScale(8), maxWidth: moderateScale(110), fontSize: moderateScale(13) },
  quickTextXl: { color:'#111827', fontWeight: '800', textAlign:'center', maxWidth: moderateScale(120), fontSize: moderateScale(13) },
  jobCardWhite: { backgroundColor:'#ffffff', borderRadius: moderateScale(16), padding: moderateScale(16), marginTop: moderateScale(8), flexDirection: 'row', alignItems: 'center' },
  jobTitleDark: { color:'#111827', fontWeight:'700', fontSize: moderateScale(16) },
  jobMetaDark: { color:'#374151', fontSize: moderateScale(14) },
  dotSep: { color:'#9CA3AF' },
  linkBlue: { color:'#3B5BFD', fontWeight:'700' },
  greenTag: { backgroundColor:'#D7F5E7', borderRadius: moderateScale(14), paddingHorizontal: moderateScale(10), paddingVertical: moderateScale(4) },
  greenTagText: { color:'#118B50', fontWeight:'700', fontSize: moderateScale(12) },
  primaryBtnFill: { backgroundColor: '#3b5bfd', paddingVertical: moderateScale(12), paddingHorizontal: moderateScale(16), borderRadius: moderateScale(12) },
  primaryBtnFillOffline: { backgroundColor: '#ff3b30' },
  primaryBtnFillText: { color: '#ffffff', fontWeight: '700' },
  assignBtnRed: { backgroundColor: '#3b5bfd', paddingVertical: moderateScale(12), paddingHorizontal: moderateScale(16), borderRadius: moderateScale(12) },
  assignBtnRedText: { color: '#ffffff', fontWeight: '900' },
  assignedBtn: { backgroundColor: '#26e07f', paddingVertical: moderateScale(12), paddingHorizontal: moderateScale(16), borderRadius: moderateScale(12) },
  assignedBtnText: { color: '#0b1960', fontWeight: '900' },
  cardShadow: { shadowColor:'#000', shadowOpacity:0.08, shadowRadius:8, shadowOffset:{ width:0, height:4 }, elevation:2 },
  
  // Modal styles
  modalBackdrop: { flex:1, backgroundColor:'rgba(0,0,0,0.5)', alignItems:'center', justifyContent:'center' },
  modalCard: { backgroundColor:'#0a1a4a', borderRadius:16, padding:20, width:'86%', borderWidth:1, borderColor:'#24357a' },
  modalTitle: { color:'#ffffff', fontWeight:'800', fontSize: moderateScale(18) },
  modalSub: { color:'#cfe0ff', marginTop: 8 },
  modalRow: { flexDirection:'row', justifyContent:'flex-end', marginTop: 16 },
  modalBtnOutline: { paddingVertical:12, paddingHorizontal:16, borderRadius:12, borderWidth:1, borderColor:'#3b5bfd', marginRight: 10 },
  modalBtnOutlineText: { color:'#cfe0ff', fontWeight:'700' },
  modalBtnFill: { paddingVertical:12, paddingHorizontal:16, borderRadius:12, backgroundColor:'#3b5bfd' },
  modalBtnFillText: { color:'#ffffff', fontWeight:'700' },

  // Notice banner
  noticeBanner: { position:'absolute', left: 16, right:16, top: '35%', backgroundColor:'#0b1f66', borderColor:'#2a3e85', borderWidth:1.4, borderRadius:22, paddingVertical:24, paddingHorizontal:20 },
  noticeHeaderRow: { flexDirection:'row', alignItems:'center' },
  noticeTitle: { color:'#ffffff', fontWeight:'900', marginLeft: 12, fontSize: moderateScale(20) },
  noticeSub: { color:'#cfe0ff', marginTop: 12, fontSize: moderateScale(14) },
  noticeActionsRow: { flexDirection:'row', justifyContent:'flex-end', marginTop: 16 },
  noticeBtnOutline: { paddingVertical:12, paddingHorizontal:16, borderRadius:14, borderWidth:1, borderColor:'#3b5bfd', marginRight: 12 },
  noticeBtnOutlineText: { color:'#cfe0ff', fontWeight:'800' },
  noticeBtnFill: { paddingVertical:12, paddingHorizontal:16, borderRadius:14, backgroundColor:'#3b5bfd' },
  noticeBtnFillText: { color:'#ffffff', fontWeight:'800' },
});

export default DashboardScreen;
