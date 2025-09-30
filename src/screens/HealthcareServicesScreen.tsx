import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { useNavigation, useIsFocused, useRoute } from '@react-navigation/native';
import { getCompanyInfo } from '../utils/appState';
import { moderateScale } from '../utils/responsive';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import OpusAgentLogo from '../components/OpusAgentLogo';

const HealthcareServicesScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const isFocused = useIsFocused();
  const [brandName, setBrandName] = useState('BRAND NAME');

  useEffect(() => {
    if (isFocused) {
      setBrandName(getCompanyInfo().companyName || 'BRAND NAME');
    }
  }, [isFocused]);

  const healthcareServices = useMemo(() => {
    // Removed doctor consulting related options
    return [
      'Medicine delivery',
      'Lab test',
      'Physiotherapy',
      'Mental wellness'
    ];
  }, []);

  const handleSelect = () => {
    navigation.navigate('KYCVerification', { sector: 'healthcare' });
  };

  return (
    <LinearGradient colors={["#0A0F4A", "#001973"]} start={{x:0,y:0}} end={{x:0,y:1}} style={styles.gradientBg}>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={moderateScale(24)} color="#ffffff" />
          </TouchableOpacity>
          <View style={styles.logoWrap}>
            <OpusAgentLogo />
            <Text style={styles.title}>{brandName}</Text>
          </View>
        </View>

        {/* Instruction */}
        <Text style={styles.instruction}>Select your service sector</Text>

        {/* Healthcare Services Card */}
        <View style={styles.servicesCard}>
          {/* Sector Header */}
          <View style={styles.sectorHeader}>
            <View style={styles.iconContainer}>
              <Ionicons name="heart" size={moderateScale(24)} color="#FF6B6B" />
            </View>
            <Text style={styles.sectorTitle}>Healthcare</Text>
            <Ionicons name="chevron-down" size={moderateScale(20)} color="#000" />
          </View>

          {/* Services List */}
          <View style={styles.servicesList}>
            {healthcareServices.map((service, index) => (
              <View key={index} style={styles.serviceItem}>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={styles.serviceText}>{service}</Text>
              </View>
            ))}
          </View>

          {/* Select Button */}
          <TouchableOpacity style={styles.selectButton} onPress={handleSelect}>
            <Text style={styles.selectButtonText}>Select</Text>
          </TouchableOpacity>
        </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBg: { flex: 1 },
  container: {
    flex: 1,
    padding: moderateScale(20),
  },
  scrollContent: {
    paddingBottom: moderateScale(40),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(20),
    marginBottom: moderateScale(30),
  },
  backButton: {
    marginRight: moderateScale(20),
  },
  logoWrap: {
    alignItems: 'center',
    flex: 1,
  },
  logoMark: {
    color: '#ffffff',
    fontSize: moderateScale(32),
    fontWeight: '900',
    letterSpacing: 1,
  },
  title: {
    color: '#ffffff',
    fontSize: moderateScale(16),
    marginTop: moderateScale(4),
    fontWeight: '600',
  },
  instruction: {
    color: '#ffffff',
    fontSize: moderateScale(20),
    fontWeight: '600',
    marginBottom: moderateScale(30),
    textAlign: 'center',
  },
  servicesCard: {
    backgroundColor: '#ffffff',
    borderRadius: moderateScale(16),
    padding: moderateScale(20),
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: moderateScale(8),
    shadowOffset: { width: 0, height: moderateScale(4) },
    elevation: 3,
  },
  sectorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(20),
    paddingBottom: moderateScale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  iconContainer: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: '#FFE5E5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(12),
  },
  sectorTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: '#000000',
    flex: 1,
  },
  servicesList: {
    marginBottom: moderateScale(24),
  },
  serviceItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: moderateScale(12),
  },
  bulletPoint: {
    fontSize: moderateScale(18),
    color: '#000000',
    marginRight: moderateScale(12),
    marginTop: moderateScale(2),
  },
  serviceText: {
    fontSize: moderateScale(16),
    color: '#000000',
    flex: 1,
    lineHeight: moderateScale(22),
  },
  selectButton: {
    backgroundColor: '#3B5BFD',
    paddingVertical: moderateScale(16),
    borderRadius: moderateScale(14),
    alignItems: 'center',
    shadowColor: '#3B5BFD',
    shadowOpacity: 0.35,
    shadowRadius: moderateScale(8),
    shadowOffset: { width: 0, height: moderateScale(4) },
    elevation: 3,
  },
  selectButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: moderateScale(16),
  },
});

export default HealthcareServicesScreen;
