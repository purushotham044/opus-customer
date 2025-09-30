import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, TextInput, Switch } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import BackButton from '../components/BackButton';
import { moderateScale } from '../utils/responsive';
import BottomTab from '../components/BottomTab';

type CategoryId = 'home' | 'salon' | 'pet' | 'appliance' | 'healthcare' | 'automobile';

type ServiceGroup = {
  title: string;
  items: string[];
};

type Category = {
  id: CategoryId;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  groups: ServiceGroup[];
};

const CATEGORIES: Category[] = [
  {
    id: 'home',
    title: 'Home Services',
    icon: 'home',
    groups: [
      { title: 'Cleaning & Maintenance', items: [
        'Home Deep Cleaning',
        'Sofa & Carpet Cleaning',
        'Bathroom & Kitchen Cleaning',
        'Pest Control Services',
      ] },
      { title: 'Plumbing & Electrical', items: [
        'Plumbing Repairs (Leaks, Tap, Pipes)',
        'Electrician Services (Wiring, Switchboard, Lighting)',
        'Bathroom Plumbing service',
      ] },
      { title: 'Furniture & Carpentry', items: [
        'Furniture Assembly & Repair',
        'Door & Window Repair',
        'Wardrobe & Cabinet Repair',
      ] },
      { title: 'Painting & Renovation', items: [
        'Interior & Exterior Painting',
        'Modular Kitchen Work',
        'Waterproofing Solutions',
        'Minor Home Renovations',
      ] },
    ],
  },
  {
    id: 'salon',
    title: 'Salon & Spa (Home)',
    icon: 'cut',
    groups: [
      { title: 'Women’s Salon', items: [
        'Haircut & Styling',
        'Hair Coloring & Highlights',
        'Manicure & Pedicure',
        'Facial & Cleanup',
        'Waxing & Threading',
        'Bridal Makeup',
      ] },
      { title: 'Men’s Salon', items: [
        'Haircut & Styling',
        'Beard Grooming & Trimming',
        'Hair Coloring',
        'Head Massage',
        'Facial & Cleanup',
      ] },
      { title: 'Unisex & Spa', items: [
        'Body Massage',
        'Hair Spa & Treatments',
        'Skin Care Packages',
        'Relaxation Therapies',
      ] },
    ],
  },
  {
    id: 'pet',
    title: 'Pet Care (Home)',
    icon: 'paw',
    groups: [
      { title: 'Pet Grooming', items: [
        'Bath & Haircut',
        'Nail Trimming & Ear Cleaning',
        'Tick & Flea Treatment',
        'Styling & Coat Care',
      ] },
      { title: 'Pet Health & Training', items: [
        'Veterinary Consultation',
        'Vaccination Services',
        'Pet Training (Basic/Advanced)',
        'Nutrition & Diet Consultation',
      ] },
      { title: 'Pet Boarding & Sitting', items: [
        'Pet Boarding (Daily/Weekly)',
        'Pet Sitting at Home',
        'Dog Walking Services',
        'Pet Daycare',
      ] },
    ],
  },
  {
    id: 'appliance',
    title: 'Appliances',
    icon: 'hardware-chip',
    groups: [
      { title: 'Kitchen Appliances', items: [
        'Refrigerator Repair & Maintenance',
        'Microwave Oven Repair',
        'Gas Stove & Hob Repair',
        'Chimney & Exhaust Fan Cleaning/Repair',
        'Dishwasher Service',
      ] },
      { title: 'Cooling & Heating', items: [
        'Air Conditioner Installation & Service',
        'AC Gas Filling & Cooling Issues',
        'Heater & Geyser Repair',
        'Water Cooler Service',
        'Washing Machine Repair (Front/Top Load)',
        'Dryer Repair',
      ] },
      { title: 'Home Electronics', items: [
        'Television Repair (LED/LCD/Smart TV)',
        'Home Theater & Speaker System Repair',
        'Inverter & UPS Service',
        'Fan & Cooler Repair',
      ] },
      { title: 'Installation & Uninstallation', items: [
        'Appliance Installation (Fridge, AC, TV, Washing Machine, etc.)',
        'Appliance Uninstallation & Relocation Support',
      ] },
    ],
  },
  {
    id: 'healthcare',
    title: 'Healthcare',
    icon: 'medkit',
    groups: [
      { title: 'Diagnostics Tests', items: [
        'Complete blood picture',
        'Blood sugar level',
        'Hb A1C levels',
        'Urine analysis',
        'Lipid Profile Screening',
        'Thyroid Screening',
        'Liver Function Test',
        'Kidney function test',
        'Thyroid Function Test',
        'Cardiac markers',
        'Arterial blood gases',
        'Serum Electrolytes',
      ] },
      { title: 'Comprehensive health checkups', items: [
        'Diabetic package',
        'Basic master health checkup',
        'Preventive Health Checkup',
        'Senior Citizen Health Checkup',
        'Whole Body health checkup',
        'Healthy Heart Premium',
      ] },
      { title: 'Advanced Diagnosis', items: [
        'Sleep Study',
        'Ambulatory Blood pressure monitoring',
        'Holter Monitoring',
        'X-ray at home',
        'ECG at home',
      ] },
      { title: 'Physiotherapy', items: [
        'Musculoskeletal / Orthopedic Physiotherapy',
        'Neurological Physiotherapy',
        'Cardiopulmonary Physiotherapy',
        'Pediatric Physiotherapy',
        'Geriatric Physiotherapy',
      ] },
    ],
  },
  {
    id: 'automobile',
    title: 'Automobile',
    icon: 'car',
    groups: [
      { title: 'Car • General Maintenance & Repairs', items: [
        'Oil Change',
        'Brake Inspection & Replacement',
        'Battery Check & Replacement',
        'Car AC Service',
        'Suspension & Steering Repair',
      ] },
      { title: 'Car • Engine & Electronics', items: [
        'Engine Diagnostics & Repair',
        'Transmission Repair/Replacement',
        'Spark Plug Replacement',
        'Alternator & Starter Motor Repair',
        'Car Wiring & Electrical Issue Fix',
        'AC & Heating System Service',
      ] },
      { title: 'Car • Body & Paint Work', items: [
        'Dent Removal',
        'Scratch Repair & Painting',
        'Bumper Repair',
        'Windshield & Glass Replacement',
      ] },
      { title: 'Car • Tires & Wheels', items: [
        'New Tire Installation',
        'Wheel Alignment',
        'Tire Puncture Repair',
        'Alloy Wheel Restoration',
      ] },
      { title: 'Car • Detailing & Cleaning', items: [
        'Car Wash (Interior/Exterior)',
        'Deep Interior Cleaning',
        'Polishing & Waxing',
        'Ceramic Coating',
      ] },
      { title: 'Bike • General Maintenance & Repairs', items: [
        'Oil Change',
        'Brake Adjustment & Replacement',
        'Battery Check & Replacement',
        'Bike Suspension & Steering Repair',
      ] },
      { title: 'Bike • Engine & Electronics', items: [
        'Engine Diagnostics & Repair',
        'Gearbox Repair/Replacement',
        'Spark Plug Replacement',
        'Starter Motor Repair',
        'Bike Wiring & Electrical Issue Fix',
        'Headlight & Indicator Service',
      ] },
      { title: 'Bike • Body & Paint Work', items: [
        'Dent Removal',
        'Scratch Repair & Painting',
        'Frame & Panel Repair',
      ] },
      { title: 'Bike • Tires & Wheels', items: [
        'New Tire Installation',
        'Wheel Balancing & Alignment',
        'Tire Puncture Repair',
      ] },
      { title: 'Bike • Detailing & Cleaning', items: [
        'Bike Wash (Exterior/Chain Cleaning)',
        'Deep Seat & Interior Cleaning',
        'Polishing & Waxing',
      ] },
      { title: 'Acting Drivers', items: [
        'Temporary Driver for Trips',
        'Hourly Driver Hire',
        'Pick-up & Drop Service (Driver Only)',
        'Corporate Driver Service',
        'Long-Distance Driver Support',
      ] },
    ],
  },
];

const AddNewServiceScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const initialRoot = (route.params as any)?.root as CategoryId | undefined;
  const lockRoot = !!(route.params as any)?.lockRoot;
  const [activeCategory, setActiveCategory] = useState<CategoryId>(initialRoot || 'home');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (key: string) => {
    setExpandedGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };
  const [description, setDescription] = useState<string>('');
  const [price, setPrice] = useState<string>('');
  const [available, setAvailable] = useState<boolean>(true);

  return (
    <LinearGradient colors={["#0A0F4A", "#001973"]} start={{x:0,y:0}} end={{x:0,y:1}} style={styles.gradientBg}>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <View style={styles.headerRow}>
            <BackButton style={styles.headerBack} color="#ffffff" size={moderateScale(22)} />
            <Text style={styles.headerTitle}>Add New Service</Text>
            <View style={{ width: moderateScale(22) }} />
          </View>

          {/* Category buttons removed as requested */}

          {/* Category heading based on selected sector */}
          <View style={styles.categoryHeader}>
            <View style={styles.categoryIconCircle}>
              <Ionicons name={CATEGORIES.find(c => c.id === activeCategory)?.icon || 'apps'} size={moderateScale(24)} color="#3B5BFD" />
            </View>
            <Text style={styles.categoryTitle}>{CATEGORIES.find(c => c.id === activeCategory)?.title || 'Services'}</Text>
          </View>

          {/* Single active category with dropdown groups and multi-select items */}
          <View style={styles.card}>
            {/* Card header removed to simplify UI */}
            {CATEGORIES.find(c=>c.id===activeCategory)?.groups.map(group => {
              const key = `${activeCategory}:${group.title}`;
              const isOpen = !!expandedGroups[key];
              return (
                <View key={group.title} style={{ marginBottom: moderateScale(10) }}>
                  <TouchableOpacity style={styles.groupHeaderRow} onPress={()=>toggleGroup(key)} activeOpacity={0.85}>
                    <Text style={styles.groupTitle}>{group.title}</Text>
                    <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={moderateScale(18)} color="#0b1960" />
                  </TouchableOpacity>
                  {isOpen && group.items.map(item => {
                    const isSelected = selectedServices.includes(item);
                    return (
                      <TouchableOpacity key={item} style={[styles.optionRow, isSelected && styles.optionRowActive]} onPress={() => {
                        setSelectedServices(prev => prev.includes(item) ? prev.filter(i=>i!==item) : [...prev, item]);
                      }} activeOpacity={0.85}>
                        <View style={[styles.optionIconCircle, isSelected && styles.optionIconCircleActive]}>
                          <Ionicons name={isSelected ? 'checkmark' : (CATEGORIES.find(c=>c.id===activeCategory)?.icon || 'apps')} size={moderateScale(18)} color={isSelected ? '#ffffff' : '#3B5BFD'} />
              </View>
                        <Text style={styles.optionText}>{item}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })}
          </View>

          {/* Service Details */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.headerIconCircle}>
                <Ionicons name="create-outline" size={moderateScale(18)} color="#3B5BFD" />
              </View>
              <Text style={styles.cardTitle}>Service Details</Text>
            </View>
            <Text style={styles.label}>Short Description</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Describe your service briefly..."
              placeholderTextColor="#A3B0D1"
              value={description}
              onChangeText={setDescription}
              multiline
            />
            <Text style={styles.label}>Base Price (₹)</Text>
            <TextInput
              style={styles.input}
              placeholder="₹ 0.00"
              placeholderTextColor="#A3B0D1"
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
            />
          </View>

          {/* Availability */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.headerIconCircle}>
                <Ionicons name="time" size={moderateScale(18)} color="#3B5BFD" />
              </View>
              <Text style={styles.cardTitle}>Availability</Text>
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Make this service available</Text>
              <Switch value={available} onValueChange={setAvailable} trackColor={{ false: '#9AA5C9', true: '#A7DCC0' }} thumbColor={available ? '#12B76A' : '#ffffff'} />
            </View>
            <Text style={styles.hint}>Toggle to set service status</Text>
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, selectedServices.length===0 && styles.primaryBtnDisabled]}
            disabled={selectedServices.length===0}
            onPress={() => navigation.navigate('ServiceSubmitted', { 
              serviceName: selectedServices.join(', '), 
              submittedOn: new Date().toLocaleString() 
            })}
          >
            <Text style={styles.primaryBtnText}>Submit for Review</Text>
          </TouchableOpacity>

          <Text style={styles.footerNote}>Our team will verify before making it live.</Text>
        </ScrollView>
        <BottomTab active={'Home'} />
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBg: { flex: 1 },
  container: { flex: 1, padding: moderateScale(20) },
  scrollContent: { paddingBottom: moderateScale(140) },
  headerRow: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', marginBottom: moderateScale(12) },
  headerBack: { padding: moderateScale(6) },
  headerTitle: { color:'#ffffff', fontWeight:'800', fontSize: moderateScale(18) },
  card: { backgroundColor:'#ffffff', borderRadius: moderateScale(16), padding: moderateScale(16), marginBottom: moderateScale(14) },
  cardHeader: { flexDirection:'row', alignItems:'center', justifyContent:'center', marginBottom: moderateScale(10) },
  headerIconCircle: { width: moderateScale(32), height: moderateScale(32), borderRadius: moderateScale(16), backgroundColor:'#EEF2FF', alignItems:'center', justifyContent:'center', marginRight: moderateScale(10) },
  cardTitle: { color:'#0b1960', fontWeight:'700' },
  categoryHeader: { flexDirection:'row', alignItems:'center', marginBottom: moderateScale(20), paddingHorizontal: moderateScale(4) },
  categoryIconCircle: { width: moderateScale(48), height: moderateScale(48), borderRadius: moderateScale(24), backgroundColor:'#EAF0FF', alignItems:'center', justifyContent:'center', marginRight: moderateScale(12) },
  categoryTitle: { color:'#ffffff', fontWeight:'800', fontSize: moderateScale(20) },
  catChip: { flexDirection:'row', alignItems:'center', borderRadius: moderateScale(16), borderWidth:1, borderColor:'#2a3e85', paddingVertical: moderateScale(6), paddingHorizontal: moderateScale(10), marginRight: moderateScale(8), backgroundColor:'#1a2a6b' },
  catChipActive: { backgroundColor:'#e6e8ff', borderColor:'#e6e8ff' },
  catChipText: { color:'#cfe0ff', marginLeft: moderateScale(6), fontWeight:'700' },
  catChipTextActive: { color:'#0b1960' },
  groupHeaderRow: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingVertical: moderateScale(6) },
  groupTitle: { color:'#0b1960', fontWeight:'800' },
  optionRow: { flexDirection:'row', alignItems:'center', borderWidth:1, borderColor:'#E4E9FF', borderRadius: moderateScale(14), padding: moderateScale(12), marginBottom: moderateScale(10), backgroundColor:'#F9FAFF' },
  optionRowActive: { borderColor:'#3B5BFD', backgroundColor:'#EEF3FF' },
  optionIconCircle: { width: moderateScale(44), height: moderateScale(44), borderRadius: moderateScale(22), backgroundColor:'#EAF0FF', alignItems:'center', justifyContent:'center', marginRight: moderateScale(12) },
  optionIconCircleActive: { backgroundColor:'#3B5BFD' },
  optionText: { color:'#0b1960', fontWeight:'600' },
  label: { color:'#0b1960', fontWeight:'600', marginTop: moderateScale(6), marginBottom: moderateScale(6) },
  input: { height: moderateScale(48), borderRadius: moderateScale(12), backgroundColor:'#F4F6FB', paddingHorizontal: moderateScale(12), color:'#000000', borderWidth:1, borderColor:'#E6ECFF' },
  textArea: { height: moderateScale(120), borderRadius: moderateScale(12), backgroundColor:'#F4F6FB', paddingHorizontal: moderateScale(12), paddingVertical: moderateScale(12), color:'#000000', borderWidth:1, borderColor:'#E6ECFF', textAlignVertical:'top' },
  switchRow: { flexDirection:'row', alignItems:'center', justifyContent:'space-between' },
  switchLabel: { color:'#0b1960', fontWeight:'600' },
  hint: { color:'#5B6B95', marginTop: moderateScale(8) },
  primaryBtn: { backgroundColor:'#3b5bfd', borderRadius: moderateScale(12), paddingVertical: moderateScale(14), alignItems:'center', marginTop: moderateScale(10) },
  primaryBtnDisabled: { opacity: 0.5 },
  primaryBtnText: { color:'#ffffff', fontWeight:'700' },
  footerNote: { color:'#cfe0ff', textAlign:'center', marginTop: moderateScale(10) },
});

export default AddNewServiceScreen;


