import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Platform } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import OpusAgentLogo from '../components/OpusAgentLogo';
import { getCompanyInfo, getNotifications, getTickets } from '../utils/appState';
import BottomTab from '../components/BottomTab';
import { moderateScale } from '../utils/responsive';

const SupportScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [brandName, setBrandName] = useState('BRAND NAME');
  const [notificationCount, setNotificationCount] = useState<number>(0);
  const [tickets, setTickets] = useState<any[]>([]);

  useEffect(() => {
    if (isFocused) {
      setBrandName(getCompanyInfo().companyName || 'BRAND NAME');
      setNotificationCount(getNotifications().length);
      setTickets(getTickets());
    }
  }, [isFocused]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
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

        {/* Support Section */}
        <Text style={styles.supportHeading}>How can we help you today?</Text>
        <View style={styles.grid}>
          <TouchableOpacity style={[styles.tile, styles.cardShadow]} onPress={() => navigation.navigate('PaymentIssues')}>
            <View style={styles.tileIcon}>
              <Ionicons name="wallet-outline" size={moderateScale(24)} color="#3B5BFD" />
            </View>
            <Text style={styles.tileTitle}>Payment Issues</Text>
            <Text style={styles.tileSub}>Delayed payouts, earnings</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.tile, styles.cardShadow]} onPress={() => navigation.navigate('JobIssues')}>
            <View style={styles.tileIcon}>
              <Ionicons name="briefcase-outline" size={moderateScale(24)} color="#3B5BFD" />
            </View>
            <Text style={styles.tileTitle}>Job Issues</Text>
            <Text style={styles.tileSub}>Customer, address problems</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.tile, styles.cardShadow]} onPress={() => navigation.navigate('TechnicalHelp')}>
            <View style={styles.tileIcon}>
              <Ionicons name="settings-outline" size={moderateScale(24)} color="#3B5BFD" />
            </View>
            <Text style={styles.tileTitle}>Technical Help</Text>
            <Text style={styles.tileSub}>App bugs, login issues</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.tile, styles.cardShadow]} onPress={() => navigation.navigate('KYCVerification')}>
            <View style={styles.tileIcon}>
              <Ionicons name="card-outline" size={moderateScale(24)} color="#3B5BFD" />
            </View>
            <Text style={styles.tileTitle}>KYC & Verification</Text>
            <Text style={styles.tileSub}>Document upload issues</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Tickets Section */}
        <View style={styles.ticketsHeader}>
          <Text style={styles.sectionHeader}>Recent Tickets</Text>
          <TouchableOpacity onPress={() => navigation.navigate('TicketsList')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        
        {tickets.length === 0 ? (
          <View style={[styles.ticketCard, {alignItems:'center'}]}>
            <View style={{flex:1}}>
              <Text style={[styles.ticketTitle, {color:'#6B7280'}]}>No tickets yet</Text>
              <Text style={styles.ticketMeta}>Raise a ticket to see it here</Text>
            </View>
          </View>
        ) : (
          tickets.slice(0, 3).map((t) => (
            <View key={t.id} style={styles.ticketCard}>
              <View style={styles.ticketContent}>
                <Text style={styles.ticketId}>{t.id}</Text>
                <Text style={styles.ticketTitle}>{t.title}</Text>
                <Text style={styles.ticketMeta}>Last updated: {new Date(t.updatedAt).toLocaleString()}</Text>
              </View>
              <View style={styles.badgeBlue}>
                <Text style={styles.badgeBlueText}>{t.status}</Text>
              </View>
            </View>
          ))
        )}

        {/* Raise Ticket CTA */}
        <TouchableOpacity style={styles.raiseTicketBtn} onPress={() => navigation.navigate('RaiseTicket')} activeOpacity={0.85}>
          <Text style={styles.raiseTicketText}>Raise a Ticket</Text>
        </TouchableOpacity>

        {/* Bottom Support Actions */}
        <TouchableOpacity style={styles.chatSupportBtn} activeOpacity={0.85}>
          <View style={{flexDirection:'row', alignItems:'center'}}>
            <Ionicons name="chatbubble-ellipses" size={moderateScale(18)} color="#ffffff" />
            <Text style={styles.chatSupportText}>  Chat with Support</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.callSupportBtn} activeOpacity={0.85}>
          <View style={{flexDirection:'row', alignItems:'center'}}>
            <Ionicons name="call" size={moderateScale(18)} color="#ff3b30" />
            <Text style={styles.callSupportText}>  Call Support Helpline</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
      <BottomTab active={'Support'} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#0A0F4A',
    padding: moderateScale(20) 
  },
  scrollContent: { 
    paddingBottom: moderateScale(120),
    paddingTop: moderateScale(10)
  },
  topRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start', 
    marginBottom: moderateScale(16) 
  },
  topRightSection: { 
    flexDirection: 'column', 
    alignItems: 'flex-end', 
    marginRight: moderateScale(12) 
  },
  topRowIcons: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: moderateScale(8) 
  },
  bellWrap: { 
    width: moderateScale(32), 
    height: moderateScale(32), 
    borderRadius: moderateScale(16), 
    backgroundColor:'#13235d', 
    alignItems:'center', 
    justifyContent:'center', 
    marginRight: moderateScale(12), 
    position:'relative' 
  },
  badge: { 
    position:'absolute', 
    top:-6, 
    right:-6, 
    backgroundColor:'#ff3b30', 
    borderRadius: 8, 
    paddingHorizontal:5, 
    paddingVertical:1 
  },
  badgeText: { 
    color:'#ffffff', 
    fontSize:10, 
    fontWeight:'700' 
  },
  avatarDot: { 
    width: moderateScale(32), 
    height: moderateScale(32), 
    borderRadius: moderateScale(16), 
    backgroundColor: '#e6e8ff' 
  },
  
  brandName: { 
    color: '#ffffff', 
    marginTop: moderateScale(12), 
    marginBottom: moderateScale(20), 
    fontSize: moderateScale(28), 
    fontWeight: '700',
    letterSpacing: moderateScale(1),
    fontFamily: Platform.OS === 'android' ? 'sans-serif-bold' : undefined 
  },
  supportHeading: { 
    color:'#ffffff', 
    fontWeight:'700', 
    marginTop: moderateScale(8), 
    marginBottom: moderateScale(16), 
    fontSize: moderateScale(18) 
  },
  grid: { 
    flexDirection:'row', 
    flexWrap:'wrap', 
    justifyContent:'space-between',
    marginBottom: moderateScale(24)
  },
  tile: { 
    backgroundColor:'#ffffff', 
    width:'48%', 
    borderRadius: moderateScale(16), 
    padding: moderateScale(16), 
    marginBottom: moderateScale(12),
    alignItems: 'center',
    textAlign: 'center'
  },
  cardShadow: { shadowColor:'#000', shadowOpacity:0.08, shadowRadius:8, shadowOffset:{ width:0, height:4 }, elevation:2 },
  tileIcon: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: '#e6e8ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: moderateScale(12)
  },
  tileTitle: { 
    color:'#111827', 
    fontWeight:'700',
    fontSize: moderateScale(14),
    textAlign: 'center',
    marginBottom: moderateScale(4)
  },
  tileSub: { 
    color:'#6B7280', 
    fontSize: moderateScale(12),
    textAlign: 'center'
  },
  ticketsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: moderateScale(8),
    marginBottom: moderateScale(16)
  },
  sectionHeader: { 
    color:'#ffffff', 
    fontWeight:'700',
    fontSize: moderateScale(18)
  },
  viewAllText: {
    color: '#3B5BFD',
    fontWeight: '600',
    fontSize: moderateScale(14)
  },
  ticketCard: { 
    backgroundColor:'#ffffff', 
    borderRadius: moderateScale(16), 
    padding: moderateScale(16), 
    marginTop: moderateScale(12),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  ticketContent: {
    flex: 1
  },
  ticketId: { 
    color:'#8fa6ff', 
    fontSize: moderateScale(12),
    fontWeight: '600'
  },
  ticketTitle: { 
    color:'#111827', 
    fontWeight:'700', 
    marginTop: moderateScale(6),
    fontSize: moderateScale(14)
  },
  ticketMeta: { 
    color:'#6B7280', 
    marginTop: moderateScale(4),
    fontSize: moderateScale(12)
  },
  badgeYellow: { 
    backgroundColor:'#FEF3C7', 
    paddingHorizontal: moderateScale(12), 
    paddingVertical: moderateScale(6), 
    borderRadius: moderateScale(16)
  },
  badgeYellowText: { 
    color:'#92400E', 
    fontWeight:'600',
    fontSize: moderateScale(12)
  },
  badgeGreen: { 
    backgroundColor:'#D1FAE5', 
    paddingHorizontal: moderateScale(12), 
    paddingVertical: moderateScale(6), 
    borderRadius: moderateScale(16)
  },
  badgeGreenText: { 
    color:'#065F46', 
    fontWeight:'600',
    fontSize: moderateScale(12)
  },
  badgeBlue: { 
    backgroundColor:'#DBEAFE', 
    paddingHorizontal: moderateScale(12), 
    paddingVertical: moderateScale(6), 
    borderRadius: moderateScale(16)
  },
  badgeBlueText: { 
    color:'#1E40AF', 
    fontWeight:'600',
    fontSize: moderateScale(12)
  },
  raiseTicketBtn: {
    marginTop: moderateScale(20),
    backgroundColor: '#3B5BFD',
    paddingVertical: moderateScale(14),
    borderRadius: moderateScale(16),
    alignItems: 'center'
  },
  raiseTicketText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: moderateScale(16)
  },
  chatSupportBtn: {
    marginTop: moderateScale(12),
    backgroundColor: '#3B5BFD',
    paddingVertical: moderateScale(14),
    borderRadius: moderateScale(12),
    alignItems: 'center'
  },
  chatSupportText: {
    color: '#ffffff',
    fontWeight: '700'
  },
  callSupportBtn: {
    marginTop: moderateScale(10),
    backgroundColor: 'transparent',
    paddingVertical: moderateScale(14),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)'
  },
  callSupportText: {
    color: '#ff3b30',
    fontWeight: '700'
  }
});

export default SupportScreen;
