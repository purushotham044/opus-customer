import React, { useEffect, useRef, useState } from 'react';
import { useNavigation, useIsFocused, useRoute } from '@react-navigation/native';
import { getCompanyInfo, getEarningsSummary, getBookings, getNotifications } from '../utils/appState';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Animated, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import OpusAgentLogo from '../components/OpusAgentLogo';
import BottomTab from '../components/BottomTab';
import { moderateScale } from '../utils/responsive';
import LineChart from '../components/LineChart';

const EarningsScreen = () => {
  const navigation = useNavigation();
  const [period, setPeriod] = useState<'Today' | 'This Month'>('Today');
  const toggleAnim = useRef(new Animated.Value(0)).current; // 0 = Today, 1 = This Month
  const [segmentWidth, setSegmentWidth] = useState(0);
  const isFocused = useIsFocused();
  const route = useRoute();
  const [brandName, setBrandName] = useState('BRAND NAME');
  const [notificationCount, setNotificationCount] = useState<number>(0);
  const [todayAmount, setTodayAmount] = useState<number>(0);
  const [todayJobs, setTodayJobs] = useState<number>(0);
  const [weeklyAmount, setWeeklyAmount] = useState<number>(0);
  const [todayCompletedList, setTodayCompletedList] = useState<any[]>([]);
  const [weeklyChartData, setWeeklyChartData] = useState<number[]>([]);
  const [weeklyChartLabels, setWeeklyChartLabels] = useState<string[]>([]);
  const [monthWeeks, setMonthWeeks] = useState<{ title: string; jobs: string; amount: string }[]>([]);

  useEffect(() => {
    if (isFocused) {
      setBrandName(getCompanyInfo().companyName || 'BRAND NAME');
      setNotificationCount(getNotifications().length);
      // Load earnings summary numbers
      const es = getEarningsSummary();
      setTodayAmount(es.todayAmount);
      setTodayJobs(es.todayCompletedCount);
      setWeeklyAmount(es.weeklyAmount);

      // Build lists from bookings
      const list = getBookings();
      const now = new Date();

      // Today's completed bookings
      const isSameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
      const todayList = list.filter(b => b.status === 'Completed' && b.createdAt && isSameDay(new Date(b.createdAt), now));
      setTodayCompletedList(todayList);

      // Last 7 days chart (including today)
      const labels: string[] = [];
      const data: number[] = [];
      for (let i = 6; i >= 0; i -= 1) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const dayLabel = d.toLocaleDateString(undefined, { weekday: 'short' });
        labels.push(dayLabel);
        const dayTotal = list
          .filter(b => (b.status === 'Completed' || b.status === 'InProgress') && b.createdAt && isSameDay(new Date(b.createdAt), d))
          .reduce((sum, b) => sum + Number(String(b.amount).replace(/[^0-9.]/g, '')) || 0, 0);
        data.push(dayTotal);
      }
      setWeeklyChartLabels(labels);
      setWeeklyChartData(data);

      // Month weekly breakdown (simple 4-week buckets)
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      const weeks: { title: string; jobs: string; amount: string }[] = [];
      let cursor = new Date(startOfMonth);
      let weekIndex = 1;
      while (cursor <= endOfMonth) {
        const weekStart = new Date(cursor);
        const weekEnd = new Date(cursor);
        weekEnd.setDate(weekEnd.getDate() + 6);
        if (weekEnd > endOfMonth) weekEnd.setTime(endOfMonth.getTime());

        const inWeek = list.filter(b => {
          const ts = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return ts >= weekStart.getTime() && ts <= weekEnd.getTime();
        });
        const amountNum = inWeek
          .filter(b => b.status === 'Completed' || b.status === 'InProgress')
          .reduce((sum, b) => sum + Number(String(b.amount).replace(/[^0-9.]/g, '')) || 0, 0);
        const jobsCount = inWeek.filter(b => b.status === 'Completed').length;

        const title = `Week ${weekIndex}: ${weekStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}–${weekEnd.toLocaleDateString(undefined, { day: 'numeric' })}`;
        weeks.push({ title, jobs: `${jobsCount} Jobs`, amount: `₹${amountNum}` });

        cursor.setDate(cursor.getDate() + 7);
        weekIndex += 1;
      }
      setMonthWeeks(weeks);
    }
  }, [isFocused]);

  // animate segmented control + cross-fade content
  const animateTo = (target: 'Today' | 'This Month') => {
    const toValue = target === 'Today' ? 0 : 1;
    Animated.timing(toggleAnim, { toValue, duration: 220, useNativeDriver: true }).start();
    setPeriod(target);
  };

  const knobTranslateX = toggleAnim.interpolate({ inputRange: [0,1], outputRange: [0, segmentWidth] });
  // content is conditionally rendered to avoid layout gaps

  const weeklyRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const focus = (route.params as any)?.focus;
    const highlight = (route.params as any)?.highlight;
    if (isFocused && focus === 'weekly' && weeklyRef?.current && scrollRef?.current) {
      // Scroll to weekly chart and briefly highlight
      try {
        // @ts-ignore
        scrollRef.current?.scrollTo?.({ y: 0, animated: true });
      } catch {}
      if (highlight) {
        // simple blink effect by toggling a state-driven style
        setBlink(true);
        setTimeout(() => setBlink(false), 1200);
      }
    }
  }, [isFocused]);

  const [blink, setBlink] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} ref={scrollRef}>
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
        <Text style={styles.pageTitle}>Earnings</Text>

        {/* Summary Card (changes with period) */}
        { period === 'Today' ? (
          <View style={[styles.summaryCard, styles.cardShadow]}>
            <View style={{flex:1}}>
              <Text style={styles.summaryTitle}>Today's Summary</Text>
              <Text style={styles.summaryMeta}>₹{todayAmount} earned today   ·   {todayJobs} Jobs Completed</Text>
            </View>
            <Text style={styles.summaryAmount}>₹{weeklyAmount}</Text>
          </View>
        ) : (
          <View style={[styles.monthSummaryCard, styles.cardShadow]}>
            <View>
              <Text style={styles.amountBig}>₹{weeklyAmount}</Text>
              <Text style={styles.monthMeta}>Earnings trend this month</Text>
              <Text style={styles.monthJobs}>Includes completed jobs only</Text>
            </View>
          </View>
        ) }

        {/* Period Toggle - animated segmented control */}
        <View style={styles.periodToggle} onLayout={(e)=>{
          const width = e.nativeEvent.layout.width;
          const pad = moderateScale(4);
          const seg = (width - pad*2) / 2;
          setSegmentWidth(seg);
        }}>
          <Animated.View style={[styles.toggleKnob, { width: segmentWidth, transform: [{ translateX: knobTranslateX }] }]} />
          <TouchableOpacity style={styles.periodBtn} onPress={()=>animateTo('Today')} activeOpacity={0.8}>
            <Text style={[styles.periodBtnText, period==='Today' && styles.periodBtnTextActive]}>Today</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.periodBtn} onPress={()=>animateTo('This Month')} activeOpacity={0.8}>
            <Text style={[styles.periodBtnText, period==='This Month' && styles.periodBtnTextActive]}>This Month</Text>
          </TouchableOpacity>
        </View>

        {/* Content: Today vs This Month */}
        { period === 'Today' ? (
        <View>
          {/* Job Breakdown */}
          <Text style={styles.sectionHeader}>Job Breakdown</Text>
          {todayCompletedList.length === 0 ? (
            <View style={[styles.jobCard, styles.cardShadow]}>
              <Text style={styles.jobMeta}>No jobs completed today</Text>
            </View>
          ) : (
            todayCompletedList.map((b, idx) => (
              <View key={String(b.id || idx)} style={[styles.jobCard, styles.cardShadow]}>
                <Text style={styles.jobTitle}>{b.serviceName || 'Service'}</Text>
                <View style={styles.jobRowBottom}>
                  <Text style={styles.jobMeta}>{new Date(b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                  <Text style={styles.jobAmount}>₹{String(b.amount).replace(/[^0-9.]/g,'') || b.amount}</Text>
                </View>
              </View>
            ))
          )}

          {/* Weekly Earnings */}
          <View style={styles.weeklyHeaderRow}>
            <Text style={styles.sectionHeader}>Weekly Earnings</Text>
            <Text style={styles.weekRange}>Last 7 days</Text>
          </View>
          <View ref={weeklyRef} style={[styles.chartCardDark, styles.cardShadow, blink && styles.chartCardHighlight]}>
            <LineChart
              data={weeklyChartData}
              labels={weeklyChartLabels}
              height={moderateScale(180)}
              maxY={1000}
              strokeColor={'#00E0FF'}
              dotColor={'#00E0FF'}
              gridColor={'#1f2a6b'}
              tension={0.002}
              valueFormatter={(v)=>`₹${v}`}
              yTickCount={4}
            />
          </View>

          {/* Next Payout */}
          <View style={[styles.payoutCard, styles.cardShadow]}>
            <View style={{flex:1}}>
              <Text style={styles.payoutTitle}>Next Payout</Text>
              <Text style={styles.payoutMeta}>Scheduled on 21st Aug, 7 PM</Text>
            </View>
            <Text style={styles.payoutAmount}>₹2,400</Text>
          </View>
          <TouchableOpacity style={styles.withdrawBtn} activeOpacity={0.9}>
            <Text style={styles.withdrawText}>Withdraw to Bank</Text>
          </TouchableOpacity>
        </View>
        ) : (
        <View>
          {/* Monthly content from mock: chart + weekly details */}
          <Text style={styles.sectionHeader}>Weekly Breakdown</Text>
          <View style={[styles.chartCardDark, styles.cardShadow]}>
            <LineChart
              data={monthWeeks.map((w)=> Number(String(w.amount).replace(/[^0-9.]/g, '')))}
              labels={monthWeeks.map((_, i)=> `Week ${i+1}`)}
              height={moderateScale(180)}
              maxY={3000}
              strokeColor={'#00E0FF'}
              dotColor={'#00E0FF'}
              gridColor={'#1f2a6b'}
              tension={0.08}
              valueFormatter={(v)=>`₹${v}`}
              yTickCount={4}
            />
          </View>

          <Text style={styles.sectionHeader}>Weekly Details</Text>
          {monthWeeks.map((w, idx)=> (
            <TouchableOpacity key={idx} style={[styles.weekRow, styles.cardShadow]} activeOpacity={0.8}>
              <View>
                <Text style={styles.weekTitle}>{w.title}</Text>
                <Text style={styles.weekJobs}>{w.jobs}</Text>
              </View>
              <View style={{flexDirection:'row', alignItems:'center'}}>
                <Text style={styles.weekAmount}>{w.amount}</Text>
                <Ionicons name="chevron-forward" size={moderateScale(18)} color="#9CA3AF" />
              </View>
            </TouchableOpacity>
          ))}
        </View>
        ) }

        
      </ScrollView>
      <BottomTab active={'Earnings'} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0F4A', padding: moderateScale(20) },
  scrollContent: { paddingBottom: moderateScale(120) },
  topRow: { flexDirection:'row', justifyContent:'space-between', alignItems:'flex-start' },
  topRightSection: { flexDirection:'column', alignItems:'flex-end', marginRight: moderateScale(12) },
  topRowIcons: { flexDirection:'row', alignItems:'center', marginBottom: moderateScale(8) },
  bellWrap: { width: moderateScale(32), height: moderateScale(32), borderRadius: moderateScale(16), backgroundColor:'#13235d', alignItems:'center', justifyContent:'center', marginRight: moderateScale(12), position:'relative' },
  badge: { position:'absolute', top:-6, right:-6, backgroundColor:'#ff3b30', borderRadius: 8, paddingHorizontal:5, paddingVertical:1 },
  badgeText: { color:'#ffffff', fontSize:10, fontWeight:'700' },
  avatarDot: { width: moderateScale(32), height: moderateScale(32), borderRadius: moderateScale(16), backgroundColor: '#e6e8ff' },
  
  brandName: { color: '#ffffff', marginTop: moderateScale(12), marginBottom: moderateScale(20), fontSize: moderateScale(28), fontWeight: '700', letterSpacing: moderateScale(1), fontFamily: Platform.OS === 'android' ? 'sans-serif-bold' : undefined },
  pageTitle: { color:'#ffffff', fontWeight:'800', fontSize: moderateScale(24), marginBottom: moderateScale(12) },

  // Summary card
  summaryCard: { backgroundColor:'#ffffff', borderRadius: moderateScale(16), padding: moderateScale(16), flexDirection:'row', alignItems:'center', marginBottom: moderateScale(12) },
  summaryTitle: { color:'#111827', fontWeight:'700' },
  summaryMeta: { color:'#6B7280', marginTop: moderateScale(8) },
  summaryAmount: { color:'#111827', fontWeight:'800', fontSize: moderateScale(28) },
  monthSummaryCard: { backgroundColor:'#ffffff', borderRadius: moderateScale(16), padding: moderateScale(16), marginBottom: moderateScale(12) },
  amountBig: { color:'#111827', fontWeight:'800', fontSize: moderateScale(32) },
  monthMeta: { color:'#111827', marginTop: moderateScale(8), fontWeight:'600' },
  monthJobs: { color:'#6B7280', marginTop: moderateScale(6) },

  // Period toggle
  periodToggle: { flexDirection:'row', backgroundColor:'#1a2a6b', borderRadius: moderateScale(14), padding: moderateScale(4), marginBottom: moderateScale(16), position:'relative' },
  toggleKnob: { position:'absolute', top: moderateScale(4), left: moderateScale(4), height: moderateScale(36), borderRadius: moderateScale(10), backgroundColor:'#e6e8ff' },
  periodBtn: { flex:1, alignItems:'center', justifyContent:'center', paddingVertical: moderateScale(10), borderRadius: moderateScale(10) },
  periodBtnText: { color:'#cfe0ff', fontWeight:'700' },
  periodBtnTextActive: { color:'#0b1960' },

  // Job cards
  sectionHeader: { color:'#ffffff', fontWeight:'700', fontSize: moderateScale(18), marginBottom: moderateScale(12) },
  jobCard: { backgroundColor:'#ffffff', borderRadius: moderateScale(16), padding: moderateScale(16), marginBottom: moderateScale(12) },
  jobTitle: { color:'#111827', fontWeight:'700' },
  jobRowBottom: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginTop: moderateScale(8) },
  jobMeta: { color:'#6B7280' },
  jobAmount: { color:'#111827', fontWeight:'800', marginLeft: moderateScale(12) },
  bonusPill: { backgroundColor:'#D1FAE5', paddingHorizontal: moderateScale(10), paddingVertical: moderateScale(6), borderRadius: moderateScale(14), marginRight: moderateScale(8) },
  bonusText: { color:'#065F46', fontWeight:'700', fontSize: moderateScale(12) },

  // Weekly
  weeklyHeaderRow: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginTop: moderateScale(8), marginBottom: moderateScale(8) },
  weekRange: { color:'#cfe0ff' },
  chartCard: { backgroundColor:'#ffffff', borderRadius: moderateScale(16), padding: moderateScale(16), marginBottom: moderateScale(16) },
  chartCardDark: { backgroundColor:'#0c1c5a', borderRadius: moderateScale(16), padding: moderateScale(16), marginBottom: moderateScale(16), borderWidth: 1, borderColor: '#1e2d70' },
  chartCardHighlight: { borderColor: '#00E0FF' },
  chartAxis: { position:'absolute', left: moderateScale(12), top: moderateScale(12) },
  axisLabel: { color:'#9CA3AF', fontSize: moderateScale(10), marginBottom: moderateScale(40) },
  chartBars: { flexDirection:'row', justifyContent:'space-between', alignItems:'flex-end', height: moderateScale(180) },
  chartBar: { width: '10%', backgroundColor:'#3B5BFD', borderRadius: moderateScale(8) },
  chartDays: { flexDirection:'row', justifyContent:'space-between', marginTop: moderateScale(8) },
  dayLabel: { color:'#6B7280', fontSize: moderateScale(12) },
  chartBarsMonth: { flexDirection:'row', justifyContent:'space-between', alignItems:'flex-end', height: moderateScale(180), paddingHorizontal: moderateScale(8) },
  chartBarMonth: { width: '18%', backgroundColor:'#3B5BFD', borderRadius: moderateScale(8) },

  // Payout
  payoutCard: { backgroundColor:'#ffffff', borderRadius: moderateScale(16), padding: moderateScale(16), marginBottom: moderateScale(12), flexDirection:'row', alignItems:'center' },
  payoutTitle: { color:'#111827', fontWeight:'700' },
  payoutMeta: { color:'#6B7280', marginTop: moderateScale(6) },
  payoutAmount: { color:'#111827', fontWeight:'800', fontSize: moderateScale(22) },
  withdrawBtn: { backgroundColor:'#3B5BFD', alignItems:'center', justifyContent:'center', paddingVertical: moderateScale(14), borderRadius: moderateScale(16) },
  withdrawText: { color:'#ffffff', fontWeight:'700' },

  // Shadow
  cardShadow: { shadowColor:'#000', shadowOpacity:0.08, shadowRadius:8, shadowOffset:{ width:0, height:4 }, elevation:2 },

  // Weekly details list (month)
  weekRow: { backgroundColor:'#ffffff', borderRadius: moderateScale(16), padding: moderateScale(16), marginBottom: moderateScale(12), flexDirection:'row', alignItems:'center', justifyContent:'space-between' },
  weekTitle: { color:'#111827', fontWeight:'700' },
  weekJobs: { color:'#6B7280', marginTop: moderateScale(6) },
  weekAmount: { color:'#111827', fontWeight:'800' },
  weekAmountHighlight: { color:'#3B5BFD' },
});

export default EarningsScreen;
