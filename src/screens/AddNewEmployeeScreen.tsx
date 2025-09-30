import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, TextInput, Switch, Alert, Image, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { moderateScale } from '../utils/responsive';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { addEmployee, getSelectedSector } from '../utils/appState';

const AddNewEmployeeScreen: React.FC = () => {
  const navigation = useNavigation();
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    address: '',
    isActive: true,
    photo: null as string | null,
  });
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [roleSearchQuery, setRoleSearchQuery] = useState('');
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  const roles = [
    'AC Technician',
    'Acting Driver: Corporate Driver',
    'Acting Driver: Hourly Hire',
    'Acting Driver: Long-Distance Support',
    'Acting Driver: Pick-up & Drop',
    'Acting Driver: Trip-based',
    'Advanced Diagnosis: Ambulatory BP Monitoring',
    'Advanced Diagnosis: ECG at home',
    'Advanced Diagnosis: Holter Monitoring',
    'Advanced Diagnosis: Sleep Study',
    'Advanced Diagnosis: X-ray at home',
    'Appliance: AC Gas Filling/Cooling',
    'Appliance: AC Installation & Service',
    'Appliance: Chimney/Exhaust Cleaning',
    'Appliance: Dishwasher Service',
    'Appliance: Dryer Repair',
    'Appliance: Fan/Cooler Repair',
    'Appliance: Gas Stove & Hob Repair',
    'Appliance: Heater & Geyser Repair',
    'Appliance: Installation (Fridge/AC/TV/Washing Machine)',
    'Appliance: Inverter & UPS Service',
    'Appliance: Microwave Oven Repair',
    'Appliance: Refrigerator Repair',
    'Appliance: TV Repair (LED/LCD/Smart)',
    'Appliance: Uninstallation/Relocation',
    'Appliance: Washing Machine Repair',
    'Appliance: Water Cooler Service',
    'Bike Body: Dent Removal',
    'Bike Body: Frame/Panel Repair',
    'Bike Body: Scratch Repair & Painting',
    'Bike Clean: Wash & Chain Cleaning',
    'Bike Detail: Polishing & Waxing',
    'Bike Detail: Seat/Interior Cleaning',
    'Bike Repair: Battery Service',
    'Bike Repair: Brake Service',
    'Bike Repair: Electrical Wiring',
    'Bike Repair: Engine Diagnostics/Repair',
    'Bike Repair: Gearbox Repair/Replacement',
    'Bike Repair: Headlight/Indicator Service',
    'Bike Repair: Oil Change',
    'Bike Repair: Spark Plug Replacement',
    'Bike Repair: Starter Motor Repair',
    'Bike Repair: Suspension & Steering',
    'Bike Tyres: Balancing & Alignment',
    'Bike Tyres: New Tire Installation',
    'Bike Tyres: Puncture Repair',
    'Carpentry: Door & Window Repair',
    'Carpentry: Furniture Assembly/Repair',
    'Carpentry: Wardrobe/Cabinet Repair',
    'Car Body: Bumper Repair',
    'Car Body: Dent Removal',
    'Car Body: Scratch Repair & Painting',
    'Car Body: Windshield/Glass Replacement',
    'Car Clean: Deep Interior Cleaning',
    'Car Clean: Wash Interior/Exterior',
    'Car Detail: Ceramic Coating',
    'Car Detail: Polishing & Waxing',
    'Car Repair: AC Service',
    'Car Repair: Alternator/Starter Repair',
    'Car Repair: Battery Service',
    'Car Repair: Brake Service',
    'Car Repair: Electrical Wiring',
    'Car Repair: Engine Diagnostics/Repair',
    'Car Repair: Heating/Cooling System',
    'Car Repair: Oil Change',
    'Car Repair: Spark Plug Replacement',
    'Car Repair: Suspension & Steering',
    'Car Repair: Transmission Repair/Replacement',
    'Car Tyres: Alloy Wheel Restoration',
    'Car Tyres: New Tire Installation',
    'Car Tyres: Tire Puncture Repair',
    'Car Tyres: Wheel Alignment',
    'Cleaning Staff',
    'Diagnostics: Arterial blood gases',
    'Diagnostics: Blood sugar level',
    'Diagnostics: Cardiac markers',
    'Diagnostics: Complete blood picture',
    'Diagnostics: Hb A1C levels',
    'Diagnostics: Kidney function test',
    'Diagnostics: Lipid Profile Screening',
    'Diagnostics: Liver Function Test',
    'Diagnostics: Serum Electrolytes',
    'Diagnostics: Thyroid Function Test',
    'Diagnostics: Thyroid Screening',
    'Diagnostics: Urine analysis',
    'Driver',
    'Electrician',
    'Health Checkup: Basic master checkup',
    'Health Checkup: Diabetic package',
    'Health Checkup: Healthy Heart Premium',
    'Health Checkup: Preventive checkup',
    'Health Checkup: Senior citizen checkup',
    'Health Checkup: Whole Body checkup',
    'Home: Bathroom Plumbing',
    'Home: Electrician Services',
    'Home: Pest Control',
    'Home: Plumbing Repairs',
    'Home Cleaning: Bathroom & Kitchen',
    'Home Cleaning: Deep Cleaning',
    'Home Cleaning: Sofa & Carpet',
    'Painter',
    'Pet Boarding: Boarding (Daily/Weekly)',
    'Pet Daycare: Daycare',
    'Pet Grooming: Bath & Haircut',
    'Pet Grooming: Nail/Ear Cleaning',
    'Pet Grooming: Styling & Coat Care',
    'Pet Grooming: Tick & Flea Treatment',
    'Pet Health: Nutrition & Diet',
    'Pet Health: Vaccination',
    'Pet Health: Veterinary Consultation',
    'Pet Sitting: At Home',
    'Pet Training: Basic/Advanced',
    'Pet Walking: Dog Walking',
    'Physiotherapy: Cardiopulmonary',
    'Physiotherapy: Geriatric',
    'Physiotherapy: Musculoskeletal/Orthopedic',
    'Physiotherapy: Neurological',
    'Physiotherapy: Pediatric',
    'Plumber',
    'Renovation: Minor Home Renovations',
    'Renovation: Modular Kitchen',
    'Renovation: Waterproofing',
    'Salon (Men): Beard Grooming/Trimming',
    'Salon (Men): Facial & Cleanup',
    'Salon (Men): Hair Coloring',
    'Salon (Men): Haircut & Styling',
    'Salon (Men): Head Massage',
    'Salon (Women): Bridal Makeup',
    'Salon (Women): Facial & Cleanup',
    'Salon (Women): Hair Coloring & Highlights',
    'Salon (Women): Haircut & Styling',
    'Salon (Women): Manicure & Pedicure',
    'Salon (Women): Waxing & Threading',
    'Security Guard',
    'Spa/Unisex: Body Massage',
    'Spa/Unisex: Hair Spa & Treatments',
    'Spa/Unisex: Relaxation Therapies',
    'Spa/Unisex: Skin Care Packages',
  ];

  // Sector-based role filtering using selected sector from login/selection
  const selectedSectorKey = (getSelectedSector?.() as 'home' | 'healthcare' | 'appliance' | 'automobile') || 'home';

  const isRoleForSector = (role: string, sector: 'home' | 'healthcare' | 'appliance' | 'automobile') => {
    const r = role.toLowerCase();
    switch (sector) {
      case 'home':
        return (
          r.startsWith('home:') ||
          r.startsWith('home cleaning') ||
          r.startsWith('cleaning staff') ||
          r.startsWith('electrician') ||
          r.startsWith('plumber') ||
          r.startsWith('carpentry:') ||
          r.startsWith('painter') ||
          r.startsWith('renovation:')
        );
      case 'healthcare':
        return (
          r.startsWith('diagnostics:') ||
          r.startsWith('health checkup:') ||
          r.startsWith('physiotherapy:')
        );
      case 'appliance':
        return (
          r.startsWith('appliance:') ||
          r === 'ac technician'
        );
      case 'automobile':
        return (
          r.startsWith('car ') ||
          r.startsWith('bike ') ||
          r.startsWith('car tyres:') ||
          r.startsWith('bike tyres:') ||
          r.startsWith('car body:') ||
          r.startsWith('bike body:') ||
          r.startsWith('car detail:') ||
          r.startsWith('bike detail:') ||
          r.startsWith('car repair:') ||
          r.startsWith('bike repair:') ||
          r.startsWith('acting driver') ||
          r === 'driver'
        );
      default:
        return true;
    }
  };

  const sectorFilteredRoles = roles.filter(role => isRoleForSector(role, selectedSectorKey));
  const baseRoles = sectorFilteredRoles.length > 0 ? sectorFilteredRoles : roles;
  const filteredRoles = baseRoles.filter(r => r.toLowerCase().includes(roleSearchQuery.trim().toLowerCase()));

  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (cameraStatus !== 'granted' || libraryStatus !== 'granted') {
      Alert.alert('Permission needed', 'Camera and photo library permissions are required.');
      return false;
    }
    return true;
  };

  const takePhoto = async () => {
    const ok = await requestPermissions();
    if (!ok) return;
    const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1,1], quality: 1 });
    if (!result.canceled) { setFormData(prev => ({ ...prev, photo: result.assets[0].uri })); setShowPhotoModal(false); }
  };

  const pickFromGallery = async () => {
    const ok = await requestPermissions();
    if (!ok) return;
    const result = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1,1], quality: 1 });
    if (!result.canceled) { setFormData(prev => ({ ...prev, photo: result.assets[0].uri })); setShowPhotoModal(false); }
  };

  const handleSave = () => {
    if (!formData.fullName || !formData.phoneNumber || !selectedRole) {
      Alert.alert('Missing Information', 'Please fill in full name, phone number and role.');
      return;
    }
    addEmployee({
      name: formData.fullName,
      role: selectedRole,
      phone: `+91 ${formData.phoneNumber}`,
      email: formData.email,
      status: formData.isActive ? 'active' : 'inactive',
      photo: formData.photo,
      avatar: formData.photo ? null : (formData.fullName ? formData.fullName.split(' ').map(n=>n[0]).join('').toUpperCase() : null),
    });
    Alert.alert('Success', 'Employee added successfully!', [{ text: 'OK', onPress: () => (navigation as any).goBack() }]);
  };

  return (
    <LinearGradient colors={["#0A0F4A","#001973"]} start={{x:0,y:0}} end={{x:0,y:1}} style={styles.gradientBg}>
      <SafeAreaView style={styles.container}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => (navigation as any).goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={moderateScale(22)} color="#ffffff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add new employee</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <View style={styles.photoSection}>
              <TouchableOpacity style={styles.photoContainer} onPress={() => setShowPhotoModal(true)} activeOpacity={0.8}>
                {formData.photo ? (<Image source={{ uri: formData.photo }} style={styles.photo} />) : (<Ionicons name="camera" size={moderateScale(32)} color="#3B5BFD" />)}
                <View style={styles.photoAddIcon}><Ionicons name="add" size={moderateScale(16)} color="#ffffff" /></View>
              </TouchableOpacity>
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Full Name *</Text>
              <TextInput style={styles.input} placeholder="Enter partner's full name" placeholderTextColor="#8E9BB9" value={formData.fullName} onChangeText={t=>setFormData(p=>({ ...p, fullName: t }))} />
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Phone Number *</Text>
              <View style={styles.phoneInputContainer}>
                <View style={styles.countryCode}><Text style={styles.countryCodeText}>+91</Text></View>
                <TextInput style={styles.phoneInput} placeholder="Enter phone number" placeholderTextColor="#8E9BB9" keyboardType="phone-pad" value={formData.phoneNumber} onChangeText={t=>setFormData(p=>({ ...p, phoneNumber: t }))} />
              </View>
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Email ID (Optional)</Text>
              <TextInput style={styles.input} placeholder="Enter email address" placeholderTextColor="#8E9BB9" autoCapitalize="none" keyboardType="email-address" value={formData.email} onChangeText={t=>setFormData(p=>({ ...p, email: t }))} />
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Partner Role *</Text>
              <TouchableOpacity style={styles.dropdownContainer} onPress={() => setShowRoleDropdown(!showRoleDropdown)} activeOpacity={0.8}>
                <Text style={[styles.dropdownText, !selectedRole && styles.placeholderText]}>{selectedRole || 'Select partner role'}</Text>
                <Ionicons name="chevron-down" size={moderateScale(20)} color="#8E9BB9" />
              </TouchableOpacity>
              {showRoleDropdown && (
                <View style={styles.dropdown}>
                  <View style={styles.dropdownSearchWrap}>
                    <Ionicons name="search" size={moderateScale(16)} color="#8E9BB9" />
                    <TextInput
                      style={styles.dropdownSearch}
                      placeholder="Search roles..."
                      placeholderTextColor="#8E9BB9"
                      value={roleSearchQuery}
                      onChangeText={setRoleSearchQuery}
                    />
                  </View>
                  <ScrollView style={{ maxHeight: moderateScale(320) }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={true} nestedScrollEnabled={true}>
                    {filteredRoles.map(role => (
                      <TouchableOpacity key={role} style={styles.dropdownItem} onPress={() => { setSelectedRole(role); setShowRoleDropdown(false); }} activeOpacity={0.8}>
                        <Text style={styles.dropdownItemText}>{role}</Text>
                      </TouchableOpacity>
                    ))}
                    {filteredRoles.length === 0 && (
                      <View style={styles.dropdownItem}><Text style={[styles.dropdownItemText,{ color:'#8E9BB9' }]}>No matches</Text></View>
                    )}
                  </ScrollView>
                </View>
              )}
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Address</Text>
              <View style={styles.addressInputContainer}>
                <TextInput style={styles.addressInput} placeholder="Enter address" placeholderTextColor="#8E9BB9" value={formData.address} onChangeText={t=>setFormData(p=>({ ...p, address: t }))} multiline />
                <Ionicons name="location" size={moderateScale(20)} color="#4CAF50" />
              </View>
            </View>

            <View style={styles.availabilityCard}>
              <View style={styles.availabilityHeader}>
                <Text style={styles.availabilityTitle}>Active Status</Text>
                <Text style={styles.availabilitySubtitle}>Partner will be available for assignments</Text>
              </View>
              <Switch value={formData.isActive} onValueChange={v=>setFormData(p=>({ ...p, isActive: v }))} trackColor={{ false: '#E0E0E0', true: '#3B5BFD' }} thumbColor={'#ffffff'} />
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.8}><Text style={styles.saveBtnText}>Save Partner</Text></TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => (navigation as any).goBack()} activeOpacity={0.8}><Text style={styles.cancelBtnText}>Cancel</Text></TouchableOpacity>
          </View>
        </ScrollView>

        <Modal visible={showPhotoModal} transparent animationType="fade" onRequestClose={() => setShowPhotoModal(false)}>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select Photo</Text>
              <Text style={styles.modalSubtitle}>Choose how you want to add a photo</Text>
              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.modalButton} onPress={takePhoto} activeOpacity={0.8}>
                  <View style={styles.modalButtonIcon}><Ionicons name="camera" size={moderateScale(24)} color="#3B5BFD" /></View>
                  <Text style={styles.modalButtonText}>Take Photo</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalButton} onPress={pickFromGallery} activeOpacity={0.8}>
                  <View style={styles.modalButtonIcon}><Ionicons name="images" size={moderateScale(24)} color="#3B5BFD" /></View>
                  <Text style={styles.modalButtonText}>Choose from Gallery</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={styles.modalCancelButton} onPress={() => setShowPhotoModal(false)} activeOpacity={0.8}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBg: { flex: 1 },
  container: { flex: 1, padding: moderateScale(20) },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: moderateScale(20) },
  backBtn: { marginRight: moderateScale(10) },
  headerTitle: { color: '#ffffff', fontWeight: '800', fontSize: moderateScale(20) },
  scrollContent: { paddingBottom: moderateScale(100) },
  card: { backgroundColor: '#ffffff', borderRadius: moderateScale(16), padding: moderateScale(20) },
  photoSection: { alignItems: 'center', marginBottom: moderateScale(24) },
  photoContainer: { width: moderateScale(100), height: moderateScale(100), borderRadius: moderateScale(50), backgroundColor: '#F4F6FB', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  photo: { width: moderateScale(100), height: moderateScale(100), borderRadius: moderateScale(50) },
  photoAddIcon: { position: 'absolute', bottom: 0, right: 0, width: moderateScale(32), height: moderateScale(32), borderRadius: moderateScale(16), backgroundColor: '#3B5BFD', alignItems: 'center', justifyContent: 'center' },
  fieldContainer: { marginBottom: moderateScale(20) },
  label: { color: '#0b1960', fontWeight: '600', fontSize: moderateScale(16), marginBottom: moderateScale(8) },
  input: { height: moderateScale(48), borderRadius: moderateScale(12), backgroundColor: '#F4F6FB', paddingHorizontal: moderateScale(12), color: '#000000', borderWidth: 1, borderColor: '#E6ECFF' },
  phoneInputContainer: { flexDirection: 'row' },
  countryCode: { height: moderateScale(48), backgroundColor: '#F4F6FB', borderTopLeftRadius: moderateScale(12), borderBottomLeftRadius: moderateScale(12), borderWidth: 1, borderColor: '#E6ECFF', borderRightWidth: 0, paddingHorizontal: moderateScale(12), justifyContent: 'center' },
  countryCodeText: { color: '#0b1960', fontWeight: '600' },
  phoneInput: { flex: 1, height: moderateScale(48), backgroundColor: '#F4F6FB', borderTopRightRadius: moderateScale(12), borderBottomRightRadius: moderateScale(12), borderWidth: 1, borderColor: '#E6ECFF', paddingHorizontal: moderateScale(12), color: '#000000' },
  dropdownContainer: { height: moderateScale(48), borderRadius: moderateScale(12), backgroundColor: '#F4F6FB', borderWidth: 1, borderColor: '#E6ECFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: moderateScale(12) },
  dropdownText: { color: '#000000', fontSize: moderateScale(16) },
  placeholderText: { color: '#8E9BB9' },
  dropdown: { backgroundColor: '#ffffff', borderRadius: moderateScale(12), borderWidth: 1, borderColor: '#E6ECFF', marginTop: moderateScale(8), maxHeight: moderateScale(340), elevation: 6, shadowColor: '#000000', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, overflow: 'hidden' },
  dropdownSearchWrap: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: moderateScale(12), paddingVertical: moderateScale(8), borderBottomWidth: 1, borderBottomColor: '#F0F0F0', backgroundColor: '#F9FAFF' },
  dropdownSearch: { flex: 1, marginLeft: moderateScale(8), color: '#000000' },
  dropdownItem: { padding: moderateScale(12), borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  dropdownItemText: { color: '#0b1960', fontSize: moderateScale(16) },
  addressInputContainer: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#F4F6FB', borderRadius: moderateScale(12), borderWidth: 1, borderColor: '#E6ECFF', paddingHorizontal: moderateScale(12), paddingVertical: moderateScale(12) },
  addressInput: { flex: 1, color: '#000000', fontSize: moderateScale(16), minHeight: moderateScale(40), textAlignVertical: 'top' },
  availabilityCard: { backgroundColor: '#F8F9FA', borderRadius: moderateScale(12), padding: moderateScale(16), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: moderateScale(24) },
  availabilityHeader: { flex: 1 },
  availabilityTitle: { color: '#0b1960', fontWeight: '700', fontSize: moderateScale(16), marginBottom: moderateScale(4) },
  availabilitySubtitle: { color: '#666', fontSize: moderateScale(14) },
  saveBtn: { backgroundColor: '#3B5BFD', borderRadius: moderateScale(12), paddingVertical: moderateScale(16), alignItems: 'center', marginBottom: moderateScale(12) },
  saveBtnText: { color: '#ffffff', fontWeight: '700', fontSize: moderateScale(16) },
  cancelBtn: { backgroundColor: '#ffffff', borderRadius: moderateScale(12), paddingVertical: moderateScale(16), alignItems: 'center', borderWidth: 1, borderColor: '#E6ECFF' },
  cancelBtnText: { color: '#666', fontWeight: '600', fontSize: moderateScale(16) },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#ffffff', borderRadius: moderateScale(16), padding: moderateScale(24), width: '85%', maxWidth: moderateScale(300) },
  modalTitle: { color: '#0b1960', fontWeight: '800', fontSize: moderateScale(20), textAlign: 'center', marginBottom: moderateScale(8) },
  modalSubtitle: { color: '#666', fontSize: moderateScale(14), textAlign: 'center', marginBottom: moderateScale(24) },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: moderateScale(20) },
  modalButton: { alignItems: 'center', flex: 1, marginHorizontal: moderateScale(8) },
  modalButtonIcon: { width: moderateScale(60), height: moderateScale(60), borderRadius: moderateScale(30), backgroundColor: '#EAF0FF', alignItems: 'center', justifyContent: 'center', marginBottom: moderateScale(8) },
  modalButtonText: { color: '#0b1960', fontWeight: '600', fontSize: moderateScale(14), textAlign: 'center' },
  modalCancelButton: { backgroundColor: '#F4F6FB', borderRadius: moderateScale(12), paddingVertical: moderateScale(12), alignItems: 'center' },
  modalCancelText: { color: '#666', fontWeight: '600', fontSize: moderateScale(16) },
});

export default AddNewEmployeeScreen;
