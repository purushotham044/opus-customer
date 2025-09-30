import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import BackButton from '../components/BackButton';
import { moderateScale } from '../utils/responsive';

import { getNotifications, clearNotifications } from '../utils/appState';

const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation();
  const [items, setItems] = useState(getNotifications());
  const [tab, setTab] = useState<'Orders' | 'Updates'>('Orders');
  const removeItem = (id: string) => setItems(prev => prev.filter(n => n.id !== id));

  const clearAll = () => { clearNotifications(); setItems([]); };

  useEffect(() => {
    const unsub = (navigation as any).addListener?.('focus', () => setItems(getNotifications()));
    return unsub;
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topRow}>
        <BackButton style={styles.backBtn} color="#0A0F4A" size={moderateScale(22)} />
        <View style={styles.bellCircle}><Ionicons name="notifications" size={moderateScale(18)} color="#ffffff" /></View>
        <Text style={styles.headerTitle}>Notifications</Text>
      </View>

      {/* Segmented tabs + actions */}
      <View style={[styles.actionsRow, { alignItems:'center' }]}>
        <View style={styles.segment}>
          <TouchableOpacity style={[styles.segmentBtn, tab==='Orders' && styles.segmentActive]} onPress={()=>setTab('Orders')} activeOpacity={0.8}>
            <Text style={[styles.segmentItem, tab==='Orders' && styles.segmentItemActive]}>Orders</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.segmentBtn, tab==='Updates' && styles.segmentActive]} onPress={()=>setTab('Updates')} activeOpacity={0.8}>
            <Text style={[styles.segmentItem, tab==='Updates' && styles.segmentItemActive]}>Updates</Text>
          </TouchableOpacity>
        </View>
        <View style={{flex:1}} />
        <TouchableOpacity style={[styles.actionBtn, styles.actionClear]} onPress={clearAll} activeOpacity={0.85}><Text style={[styles.actionText, styles.actionClearText]}>all</Text></TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.section}>{tab==='Orders' ? 'Customer Orders' : 'App Updates'}</Text>
        {items
          .filter(n => tab==='Orders' ? n.type==='order' : n.type==='app')
          .map(n => (
          <Swipeable
            key={n.id}
            renderRightActions={() => (
              <View style={styles.swipeDeleteWrap}>
                <Ionicons name="close-outline" size={moderateScale(18)} color="#ffffff" />
                <Text style={styles.swipeDeleteText}>Clear</Text>
              </View>
            )}
            onSwipeableOpen={() => removeItem(n.id)}
          >
            <View style={[styles.itemCardTight, !n.read && styles.itemUnread]}> 
              <View style={[styles.itemIcon, tab==='Orders' ? styles.iconBlue : styles.iconIndigo]}><Ionicons name={tab==='Orders' ? 'alert-circle' : 'information-circle'} size={moderateScale(16)} color="#3B5BFD" /></View>
              <View style={{flex:1}}>
                <Text style={styles.itemTitle}>{n.title}</Text>
                <Text style={styles.itemSub}>{n.sub}</Text>
              </View>
              <Text style={styles.itemTime}>{n.time}</Text>
              <TouchableOpacity onPress={()=>removeItem(n.id)} style={styles.deleteBtn} activeOpacity={0.8}>
                <Ionicons name="close-outline" size={moderateScale(16)} color="#C62828" />
              </TouchableOpacity>
            </View>
          </Swipeable>
        ))}
        {items.filter(n => tab==='Orders' ? n.type==='order' : n.type==='app').length === 0 && (
          <Text style={styles.emptyText}>No {tab.toLowerCase()}</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0F4A', padding: moderateScale(20) },
  topRow: { flexDirection:'row', alignItems:'center', marginBottom: moderateScale(12) },
  backBtn: { width: moderateScale(36), height: moderateScale(36), borderRadius: moderateScale(18), backgroundColor:'#E6ECFF', alignItems:'center', justifyContent:'center', marginRight: moderateScale(8) },
  bellCircle: { width: moderateScale(32), height: moderateScale(32), borderRadius: moderateScale(16), backgroundColor:'#3B5BFD', alignItems:'center', justifyContent:'center', marginRight: moderateScale(8) },
  headerTitle: { color:'#ffffff', fontWeight:'800', fontSize: moderateScale(20) },
  actionsRow: { flexDirection:'row', justifyContent:'space-between', marginBottom: moderateScale(12) },
  actionBtn: { backgroundColor:'#E6ECFF', paddingVertical: moderateScale(10), paddingHorizontal: moderateScale(12), borderRadius: moderateScale(12) },
  actionText: { color:'#0b1960', fontWeight:'700' },
  actionClear: { backgroundColor:'#FFEBEE' },
  actionClearText: { color:'#C62828' },
  scrollContent: { paddingBottom: moderateScale(20) },
  section: { color:'#cfe0ff', fontWeight:'800', marginTop: moderateScale(6), marginBottom: moderateScale(6) },
  itemCard: { backgroundColor:'#ffffff', borderRadius: moderateScale(14), padding: moderateScale(12), marginBottom: moderateScale(10), flexDirection:'row', alignItems:'center' },
  itemCardTight: { backgroundColor:'#ffffff', borderRadius: moderateScale(12), padding: moderateScale(10), marginBottom: moderateScale(8), flexDirection:'row', alignItems:'center' },
  itemUnread: { borderWidth: 1, borderColor:'#B3C6FF' },
  itemIcon: { width: moderateScale(24), height: moderateScale(24), borderRadius: moderateScale(12), backgroundColor:'#EEF2FF', alignItems:'center', justifyContent:'center', marginRight: moderateScale(10) },
  iconBlue: { backgroundColor:'#EEF2FF' },
  iconIndigo: { backgroundColor:'#EAE9FF' },
  itemTitle: { color:'#111827', fontWeight:'700' },
  itemSub: { color:'#6B7280', marginTop: moderateScale(2) },
  itemTime: { color:'#9CA3AF', marginLeft: moderateScale(8) },
  deleteBtn: { marginLeft: moderateScale(8), backgroundColor:'#FFEBEE', borderRadius: moderateScale(10), padding: moderateScale(6) },
  emptyText: { color:'#cfe0ff', textAlign:'center', marginTop: moderateScale(20) },
  segment: { flexDirection: 'row', backgroundColor: '#1a2a6b', borderRadius: moderateScale(12), overflow:'hidden' },
  segmentBtn: { paddingVertical: moderateScale(8), paddingHorizontal: moderateScale(12) },
  segmentItem: { color: '#cfe0ff', fontWeight:'700' },
  segmentItemActive: { color:'#0b1960' },
  segmentActive: { backgroundColor: '#e6e8ff' },
});

export default NotificationsScreen;
