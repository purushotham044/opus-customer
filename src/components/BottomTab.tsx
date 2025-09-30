import React, { useEffect, useMemo, useCallback, memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { moderateScale } from '../utils/responsive';
import { useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

interface BottomTabProps { active: string }

interface TabItemProps {
  name: string;
  index: number;
  isActive: boolean;
  onPress: () => void;
  activeIndex: Animated.SharedValue<number>;
}

const TabItem: React.FC<TabItemProps> = memo(({ name, index, isActive, onPress, activeIndex }) => {
  // Keep hook for potential subtle effects, but no transform to avoid popping
  const animatedStyle = useAnimatedStyle(() => {
    activeIndex.value; // dependency to re-render when active changes
    return {} as any;
  });

  return (
    <TouchableOpacity key={name} style={styles.tabItem} activeOpacity={0.85} onPress={onPress}>
      <Animated.View style={[styles.iconWrapper, isActive && styles.iconWrapperActive, animatedStyle]}>
        {name === 'Home' ? (
          <Ionicons name={isActive ? 'home' : 'home-outline'} size={20} color={isActive ? '#ffffff' : '#c6d0ff'} />
        ) : name === 'Bookings' ? (
          <MaterialCommunityIcons name="calendar-blank" size={20} color={isActive ? '#ffffff' : '#c6d0ff'} />
        ) : name === 'Earnings' ? (
          <Ionicons name="wallet-outline" size={20} color={isActive ? '#ffffff' : '#c6d0ff'} />
        ) : (
          <Ionicons name="headset-outline" size={20} color={isActive ? '#ffffff' : '#c6d0ff'} />
        )}
      </Animated.View>
      <Text style={[styles.tabLabel, isActive ? styles.tabLabelActive : styles.tabLabelInactive]}>
        {name === 'Earnings' ? 'Wallet' : name}
      </Text>
    </TouchableOpacity>
  );
});

const BottomTab: React.FC<BottomTabProps> = ({ active }) => {
  const navigation = useNavigation();
  const routes = useMemo(() => ['Home', 'Bookings', 'Earnings', 'Support'], []);
  const activeIndexProp = Math.max(0, routes.indexOf(active || 'Home'));
  const activeIndex = useSharedValue(activeIndexProp);
  const LIFT_AMOUNT = 0; // disabled lift to avoid icon popping

  const onPress = useCallback((name: string, route: string, index: number) => {
    if (active === name) return; // avoid redundant navigations causing flicker
    activeIndex.value = index;
    // @ts-ignore
    navigation.navigate(route as never);
  }, [active, navigation, activeIndex]);

  // keep shared index in sync with prop (no indicator animation)
  useEffect(() => {
    activeIndex.value = activeIndexProp;
  }, [activeIndexProp, activeIndex]);

  return (
    <View style={styles.floatingWrap} pointerEvents="box-none">
      <View style={styles.shadowWrap}>
        <View style={styles.container}>
          {routes.map((name, index) => {
            const isActive = active === name;
            const route = name === 'Home' ? 'Dashboard' : name;
            return (
              <TabItem
                key={name}
                name={name}
                index={index}
                isActive={isActive}
                onPress={() => onPress(name, route, index)}
                activeIndex={activeIndex}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  floatingWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  shadowWrap: { marginHorizontal: moderateScale(6), marginBottom: Platform.select({ ios: moderateScale(18), android: moderateScale(18) }), borderRadius: moderateScale(16), shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 7 }, elevation: 10, backgroundColor: 'transparent' },
  container: { backgroundColor: colors.gradientStart, paddingTop: moderateScale(10), paddingBottom: Platform.select({ ios: moderateScale(14), android: moderateScale(12) }), paddingHorizontal: moderateScale(12), flexDirection: 'row', justifyContent: 'space-between', borderRadius: moderateScale(16), overflow: 'hidden' },
  tabItem: { alignItems: 'center', justifyContent: 'flex-start', width: '25%', paddingTop: moderateScale(4) },
  iconWrapper: { backgroundColor: 'transparent', padding: moderateScale(10), borderRadius: moderateScale(40) },
  iconWrapperActive: { backgroundColor: '#6aa7ff', shadowColor: '#4A90E2', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 6, elevation: 6 },
  tabLabel: { color: colors.textSoftBlue, fontSize: moderateScale(12), marginTop: moderateScale(6) },
  tabLabelActive: { color: colors.textOnDark, fontWeight: '700', opacity: 1 },
  tabLabelInactive: { color: colors.textSoftBlue, opacity: 0.7 },
});

export default BottomTab;
