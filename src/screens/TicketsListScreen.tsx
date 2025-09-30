import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, Platform } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { getTickets } from '../utils/appState';
import { moderateScale } from '../utils/responsive';

const TicketsListScreen = () => {
  const isFocused = useIsFocused();
  const [tickets, setTickets] = useState<any[]>([]);

  useEffect(() => {
    if (isFocused) setTickets(getTickets());
  }, [isFocused]);

  const renderItem = ({ item: t }) => (
    <View style={styles.ticketCard}>
      <View style={{flex:1}}>
        <Text style={styles.ticketId}>{t.id}</Text>
        <Text style={styles.ticketTitle}>{t.title}</Text>
        <Text style={styles.ticketMeta}>{t.category}</Text>
      </View>
      <View style={styles.badgeBlue}><Text style={styles.badgeBlueText}>{t.status}</Text></View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={tickets}
        keyExtractor={t => String(t.id)}
        renderItem={renderItem}
        contentContainerStyle={{ padding: moderateScale(20), paddingBottom: moderateScale(120) }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1960' },
  ticketCard: { backgroundColor:'#ffffff', borderRadius: moderateScale(16), padding: moderateScale(16), marginBottom: moderateScale(12), flexDirection:'row', alignItems:'center', justifyContent:'space-between' },
  ticketId: { color:'#8fa6ff', fontSize: moderateScale(12), fontWeight:'600' },
  ticketTitle: { color:'#111827', fontWeight:'700', marginTop: moderateScale(6), fontSize: moderateScale(14) },
  ticketMeta: { color:'#6B7280', marginTop: moderateScale(4), fontSize: moderateScale(12) },
  badgeBlue: { backgroundColor:'#e6edff', paddingHorizontal: moderateScale(10), paddingVertical: moderateScale(6), borderRadius: moderateScale(12) },
  badgeBlueText: { color:'#3B5BFD', fontWeight:'700' },
});

export default TicketsListScreen;
