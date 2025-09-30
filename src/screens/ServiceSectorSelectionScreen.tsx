import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { getCompanyInfo, setSelectedSector as setSelectedSectorStore } from '../utils/appState';
import { RootStackParamList } from '../types/navigation';
import { moderateScale } from '../utils/responsive';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

interface ServiceSector {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  bgColor: string;
  screen: string;
}

const ServiceSectorSelectionScreen: React.FC = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [brandName, setBrandName] = useState<string>('BRAND NAME');
  const [selectedSector, setSelectedSector] = useState<string | null>(null);

  useEffect(() => {
    if (isFocused) {
      setBrandName(getCompanyInfo().companyName || 'BRAND NAME');
    }
  }, [isFocused]);

  const serviceSectors: ServiceSector[] = [
    {
      id: 'healthcare',
      title: 'Healthcare',
      description: 'Tap to view more details',
      icon: 'heart',
      iconColor: '#FF6B6B',
      bgColor: '#FFE5E5',
      screen: 'HealthcareServices'
    },
    {
      id: 'doctor',
      title: 'Doctor',
      description: 'Tap to view more details',
      icon: 'medkit',
      iconColor: '#E91E63',
      bgColor: '#FDE7EF',
      screen: 'HealthcareServices'
    },
    {
      id: 'home',
      title: 'Home Services',
      description: 'Tap to view more details',
      icon: 'home',
      iconColor: '#FF9500',
      bgColor: '#FFF3E0',
      screen: 'HomeServices'
    },
    {
      id: 'automobile',
      title: 'Automobile Services',
      description: 'Tap to view more details',
      icon: 'construct',
      iconColor: '#FF9500',
      bgColor: '#FFF3E0',
      screen: 'AutomobileServices'
    },
    {
      id: 'appliance',
      title: 'Appliance Services',
      description: 'Tap to view more details',
      icon: 'cube',
      iconColor: '#007AFF',
      bgColor: '#E3F2FD',
      screen: 'ApplianceServices'
    }
  ];

  const handleSectorSelect = (sector: ServiceSector): void => {
    setSelectedSector(sector.id);
    const map: Record<string, 'home' | 'healthcare' | 'appliance' | 'automobile'> = { healthcare:'healthcare', doctor:'healthcare', home:'home', automobile:'automobile', appliance:'appliance' };
    setSelectedSectorStore(map[sector.id]);
    // Go to sector-specific details screen first
    if (sector.id === 'doctor') {
      navigation.navigate('HealthcareServices', { mode: 'doctor' });
    } else {
      navigation.navigate(sector.screen as 'HealthcareServices' | 'HomeServices' | 'AutomobileServices' | 'ApplianceServices');
    }
    // After details, user will go to AddNewService with locked root
  };

  return (
    <LinearGradient colors={["#0A0F4A", "#001973"]} start={{x:0,y:0}} end={{x:0,y:1}} style={styles.gradientBg}>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Logo + Title */}
        <View style={styles.logoWrap}>
          <Text style={styles.logoMark}>OPUS</Text>
          <Text style={styles.title}>{brandName}</Text>
        </View>

        {/* Instruction */}
        <Text style={styles.instruction}>Select your service sector</Text>

        {/* Service Sectors */}
        <View style={styles.sectorsContainer}>
          {serviceSectors.map((sector) => (
            <TouchableOpacity
              key={sector.id}
              style={[
                styles.sectorCard,
                selectedSector === sector.id && styles.selectedSectorCard
              ]}
              onPress={() => handleSectorSelect(sector)}
              activeOpacity={0.8}
            >
              <View style={styles.sectorHeader}>
                <View style={[styles.iconContainer, { backgroundColor: sector.bgColor }]}> 
                  <Ionicons 
                    name={sector.icon} 
                    size={moderateScale(24)} 
                    color={sector.iconColor} 
                  />
                </View>
                <View style={styles.sectorInfo}>
                  <Text style={styles.sectorTitle}>{sector.title}</Text>
                  <Text style={styles.sectorDescription}>{sector.description}</Text>
                </View>
                {selectedSector === sector.id ? (
                  <Ionicons 
                    name="checkmark-circle" 
                    size={moderateScale(24)} 
                    color="#3B5BFD" 
                  />
                ) : (
                  <Ionicons 
                    name="chevron-forward" 
                    size={moderateScale(20)} 
                    color="#000" 
                  />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={[
            styles.continueButton,
            !selectedSector && styles.disabledContinueButton
          ]}
          onPress={() => navigation.navigate('KYCVerification')}
          activeOpacity={0.8}
          disabled={!selectedSector}
        >
          <Text style={[
            styles.continueButtonText,
            !selectedSector && styles.disabledContinueButtonText
          ]}>
            Continue
          </Text>
        </TouchableOpacity>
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
  logoWrap: {
    alignItems: 'center',
    marginTop: moderateScale(40),
    marginBottom: moderateScale(40),
  },
  logoMark: {
    color: '#ffffff',
    fontSize: moderateScale(40),
    fontWeight: '900',
    letterSpacing: 1,
  },
  title: {
    color: '#ffffff',
    fontSize: moderateScale(18),
    marginTop: moderateScale(8),
    fontWeight: '600',
  },
  instruction: {
    color: '#ffffff',
    fontSize: moderateScale(20),
    fontWeight: '600',
    marginBottom: moderateScale(30),
  },
  sectorsContainer: {
    flex: 1,
  },
  sectorCard: {
    backgroundColor: '#ffffff',
    borderRadius: moderateScale(16),
    padding: moderateScale(20),
    marginBottom: moderateScale(16),
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: moderateScale(8),
    shadowOffset: { width: 0, height: moderateScale(4) },
    elevation: 3,
  },
  selectedSectorCard: {
    borderWidth: 2,
    borderColor: '#3B5BFD',
    backgroundColor: '#F8F9FF',
  },
  sectorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(16),
  },
  sectorInfo: {
    flex: 1,
  },
  sectorTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: '#000000',
    marginBottom: moderateScale(4),
  },
  sectorDescription: {
    fontSize: moderateScale(14),
    color: '#666666',
  },

  continueButton: {
    backgroundColor: '#3B5BFD',
    paddingVertical: moderateScale(16),
    borderRadius: moderateScale(14),
    alignItems: 'center',
    marginTop: moderateScale(20),
    shadowColor: '#3B5BFD',
    shadowOpacity: 0.35,
    shadowRadius: moderateScale(8),
    shadowOffset: { width: 0, height: moderateScale(4) },
    elevation: 3,
  },
  continueButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: moderateScale(16),
  },
  disabledContinueButton: {
    backgroundColor: '#CCCCCC',
    shadowOpacity: 0,
    elevation: 0,
  },
  disabledContinueButtonText: {
    color: '#666666',
  },
});

export default ServiceSectorSelectionScreen;



