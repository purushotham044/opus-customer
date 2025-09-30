import React, { useMemo, useRef, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Image, Alert, Animated, Easing } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { getKyc, setKyc } from '../utils/appState';

const KYCVerificationScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const sector = (route.params && (route.params as any).sector) || undefined;
  const [step, setStep] = useState(1);

  // Company details form state
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');

  // Upload state
  const [uploads, setUploads] = useState({
    businessReg: null,
    gstCert: null,
    panCard: null,
    addressProof: null,
    governmentId: null,
  });

  useEffect(() => {
    const kyc = getKyc();
    if (kyc?.uploaded) {
      setStep(3);
    }
  }, []);

  const pickDocument = async (key) => {
    try {
      const res: any = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        multiple: false,
        copyToCacheDirectory: true,
      });
      // Support both new ({ canceled, assets }) and old shapes
      if (res.canceled || res?.type === 'cancel') return;
      const file = res.assets?.[0] ?? ({
        name: res.name,
        uri: res.uri,
        size: res.size,
        mimeType: res.mimeType,
      } as any);
      setUploads((prev) => ({ ...prev, [key]: file }));
    } catch (e) {
      // noop for now
    }
  };

  const pickImage = async (key) => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsEditing: false,
      });
      if (res.canceled) return;
      const asset = res.assets?.[0];
      const file = {
        name: asset.fileName || asset.uri?.split('/').pop() || 'image.jpg',
        uri: asset.uri,
        size: asset.fileSize,
        mimeType: 'image/jpeg',
      };
      setUploads((prev) => ({ ...prev, [key]: file }));
    } catch (e) {
      // noop
    }
  };

  const selectSource = (key) => {
    Alert.alert('Upload', 'Choose a source', [
      { text: 'Image', onPress: () => pickImage(key) },
      { text: 'Document', onPress: () => pickDocument(key) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  // Validation
  const emailRegex = /^(?:[a-zA-Z0-9_'^&\-]+(?:\.[a-zA-Z0-9_'^&\-]+)*)@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
  const phoneRegex = /^\+?\d{10,14}$/; // accepts 10-14 digits with optional +
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

  const isCompanyStepValid = useMemo(() => {
    return (
      companyName.trim().length > 2 &&
      gstRegex.test(gstNumber.trim()) &&
      emailRegex.test(officialEmail.trim()) &&
      phoneRegex.test(contactNumber.replace(/\s/g, ''))
    );
  }, [companyName, gstNumber, officialEmail, contactNumber]);

  const renderStepHeader = () => (
    <View style={styles.topHeader}>
      <Text style={styles.logo}>OPUS</Text>
      <Text style={styles.title}>KYC Verification</Text>
      <TouchableOpacity style={styles.headerBackBtn} onPress={() => (step > 1 ? setStep(step - 1) : navigation.goBack())}>
        <Text style={styles.headerBackBtnText}>Back</Text>
      </TouchableOpacity>
      <View style={styles.stepsTabs}>
        <Text style={[styles.tab, step===1 && styles.activeTab]}>Company Details</Text>
        <Text style={[styles.tab, step===2 && styles.activeTab]}>Upload Documents</Text>
        <Text style={[styles.tab, step===3 && styles.activeTab]}>Verification</Text>
      </View>
    </View>
  );

  const Step1 = (
    <View style={styles.cardContainer}>
      <Text style={styles.cardTitle}>
        {sector === 'home' ? 'Home Services Details' : sector === 'automobile' ? 'Automobile Services Details' : sector === 'appliance' ? 'Appliance Services Details' : 'Healthcare Details'}
      </Text>

      <Text style={styles.label}>
        {sector === 'home' ? 'Business Name' : sector === 'automobile' ? 'Workshop/Business Name' : sector === 'appliance' ? 'Company Name' : 'Healthcare Name'}
      </Text>
      <TextInput
        style={[styles.input, companyName.trim().length <= 2 && styles.inputDefault]}
        placeholder="Enter your company name"
        placeholderTextColor="#8E9BB9"
        value={companyName}
        onChangeText={setCompanyName}
      />

      <Text style={styles.label}>GST Number</Text>
      <TextInput
        style={[styles.input, gstNumber && !gstRegex.test(gstNumber) && styles.inputError]}
        placeholder="Enter GST number"
        placeholderTextColor="#8E9BB9"
        autoCapitalize="characters"
        value={gstNumber}
        onChangeText={setGstNumber}
      />

      <Text style={styles.label}>Official Email</Text>
      <TextInput
        style={[styles.input, officialEmail && !emailRegex.test(officialEmail) && styles.inputError]}
        placeholder="company@example.com"
        placeholderTextColor="#8E9BB9"
        keyboardType="email-address"
        autoCapitalize="none"
        value={officialEmail}
        onChangeText={setOfficialEmail}
      />

      <Text style={styles.label}>Contact Number</Text>
      <TextInput
        style={[styles.input, contactNumber && !phoneRegex.test(contactNumber.replace(/\s/g, '')) && styles.inputError]}
        placeholder="+91 98765 43210"
        placeholderTextColor="#8E9BB9"
        keyboardType="phone-pad"
        value={contactNumber}
        onChangeText={setContactNumber}
      />

      <TouchableOpacity
        style={styles.primaryBtn}
        onPress={() => setStep(2)}
        disabled={false}
      >
        <Text style={styles.primaryBtnText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );

  const UploadField = ({title, subtitle, stateKey}) => {
    const file = uploads[stateKey];
    const isImage = file?.mimeType?.startsWith('image') || /\.(png|jpg|jpeg|gif)$/i.test(file?.name || '');
    return (
      <View style={styles.uploadCard}>
        <Text style={styles.uploadTitle}>{title}</Text>
        {subtitle ? <Text style={styles.uploadSubtitle}>{subtitle}</Text> : null}

        <View style={styles.uploadPreviewWrap}>
          {!file ? (
            <TouchableOpacity style={styles.uploadBox} activeOpacity={0.8} onPress={() => selectSource(stateKey)}>
              <Text style={styles.uploadHint}>Upload PDF or JPEG (Max 5MB)</Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.uploadBox, styles.uploadFilled]}>
              {isImage ? (
                <Image source={{ uri: file.uri }} style={styles.previewImage} resizeMode="cover" />
              ) : (
                <Text style={styles.fileName} numberOfLines={1}>{file.name}</Text>
              )}
              <TouchableOpacity style={styles.removeBadge} onPress={() => setUploads((p)=>({ ...p, [stateKey]: null }))}>
                <Text style={styles.removeBadgeText}>×</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

  const Step2 = (
    <View style={styles.cardContainer}>
      <Text style={styles.cardTitle}>Upload Documents</Text>

      <UploadField
        title="Business Registration Certificate *"
        subtitle="GST Registration Certificate"
        stateKey="businessReg"
      />

      <UploadField
        title="GST Certificate *"
        subtitle="GST Registration Certificate"
        stateKey="gstCert"
      />

      <UploadField
        title="PAN Card *"
        subtitle="Company PAN Card"
        stateKey="panCard"
      />

      <UploadField
        title="Company Address Proof *"
        subtitle="Electricity Bill / Rent Agreement"
        stateKey="addressProof"
      />

      <Text style={styles.sectionTitle}>Authorized Signatory Verification</Text>
      <Text style={styles.label}>Director/Owner Name</Text>
      <TextInput style={styles.input} placeholder="Enter full name" placeholderTextColor="#8E9BB9" />

      <UploadField
        title="Government ID *"
        subtitle="Aadhaar / Passport / PAN"
        stateKey="governmentId"
      />

      <TouchableOpacity style={styles.primaryBtn} onPress={() => { setKyc({ uploaded: true, data: { uploads } }); setStep(3); }}>
        <Text style={styles.primaryBtnText}>Submit for Verification</Text>
      </TouchableOpacity>
    </View>
  );

  const Step3 = (() => {
    // review | verified — in real app, drive this from backend
    const [status, setStatus] = useState('review');
    const isVerified = status === 'verified';

    // lightweight animations (no external assets)
    const pulse = useRef(new Animated.Value(1)).current;
    const scaleIn = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      // search pulse loop
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();

      // check pop-in
      Animated.timing(scaleIn, { toValue: isVerified ? 1 : 0, duration: 500, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }).start();
    }, [isVerified]);

    // Auto-switch from review to verified after a short delay when on step 3
    useEffect(() => {
      if (step === 3 && status === 'review') {
        const timer = setTimeout(() => setStatus('verified'), 2500);
        return () => clearTimeout(timer);
      }
    }, [step, status]);
    return (
      <View>
        
        {/* Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusIllustration}>
            {!isVerified ? (
              <Animated.View style={[styles.circle, { transform: [{ scale: pulse }] }]} />
            ) : (
              <Animated.View style={[styles.checkmark, { transform: [{ scale: scaleIn }] }]} />
            )}
          </View>
          <Text style={[styles.statusTitle, isVerified && styles.statusTitleSuccess]}>
            {isVerified ? 'Your documents verified successfully' : 'Documents Under Review'}
          </Text>
          {!isVerified && (
            <Text style={styles.reviewSub}>Our team is verifying your documents. This usually takes less than 24 hours.</Text>
          )}
          <TouchableOpacity style={styles.outlineBtn} onPress={() => navigation.navigate('ContactTeam')}>
            <Text style={styles.outlineBtnText}>Contact Support</Text>
          </TouchableOpacity>
        </View>

        {/* Steps Card */}
        <View style={styles.stepsCard}>
          <Text style={styles.stepsHeading}>Verification Steps</Text>

          <View style={styles.stepRow}>
            <View style={[styles.stepIcon, styles.stepIconBlue]} />
            <View style={styles.stepTextWrap}>
              <Text style={styles.stepTitle}>Document Upload</Text>
              <Text style={styles.stepSub}>ID and business documents received</Text>
            </View>
          </View>

          <View style={styles.stepRow}>
            <View style={[styles.stepIcon, styles.stepIconIndigo]} />
            <View style={styles.stepTextWrap}>
              <Text style={styles.stepTitle}>Verification in Progress</Text>
              <Text style={styles.stepSub}>Our team is reviewing your documents</Text>
            </View>
          </View>

          <View style={styles.stepRow}>
            <View style={[styles.stepIcon, isVerified ? styles.stepIconGreen : styles.stepIconGrey]} />
            <View style={styles.stepTextWrap}>
              <Text style={[styles.stepTitle, isVerified && styles.stepTitleSuccess]}>Verification {isVerified ? 'successful' : 'Complete'}</Text>
              <Text style={styles.stepSub}>Final approval and account activation</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={[styles.primaryBtn,{marginTop:16}]} onPress={() => navigation.navigate('Dashboard')}>
          <Text style={styles.primaryBtnText}>Continue</Text>
        </TouchableOpacity>
      </View>
    );
  })();

  return (
    <View style={styles.container}>
      {renderStepHeader()}
      {step===1 && Step1}
      {step===2 && (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {Step2}
        </ScrollView>
      )}
      {step===3 && Step3}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1960', padding: 20, paddingTop: 28 },
  scrollContent: { paddingBottom: 20 },
  topHeader: { alignItems:'center', marginBottom: 12 },
  headerBackBtn: { alignSelf:'flex-start', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: '#E6ECFF', marginTop: 8, marginBottom: 10 },
  headerBackBtnText: { color:'#0b1960', fontWeight:'700' },
  
  logo: { color:'#ffffff', fontSize: 28, fontWeight:'800' },
  title: { color:'#ffffff', fontWeight:'700', marginTop: 4 },
  stepsTabs: { flexDirection:'row', backgroundColor:'#1a2a6b', borderRadius: 14, marginTop: 10, overflow:'hidden' },
  tab: { color:'#cfe0ff', paddingVertical: 8, paddingHorizontal: 12 },
  activeTab: { backgroundColor:'#e6e8ff', color:'#0b1960' },
  cardContainer: { backgroundColor:'#ffffff', borderRadius: 16, padding: 16, marginTop: 14 },
  cardContainerCenter: { backgroundColor:'#ffffff', borderRadius: 16, padding: 16, marginTop: 14, alignItems:'center' },
  cardTitle: { color:'#0b1960', fontWeight:'700', fontSize:18, marginBottom: 12 },
  sectionTitle: { color:'#0b1960', fontWeight:'700', fontSize:18, marginVertical: 12 },
  label: { color:'#0b1960', fontWeight:'600', marginTop: 8, marginBottom: 6 },
  input: { height: 48, borderRadius: 12, backgroundColor:'#F4F6FB', paddingHorizontal: 12, color:'#000000', marginBottom: 10, borderWidth:1, borderColor:'#E6ECFF' },
  inputDefault: { borderColor:'#E6ECFF' },
  inputError: { borderColor:'#FF6B6B' },
  primaryBtn: { backgroundColor:'#3b5bfd', borderRadius:12, paddingVertical: 14, alignItems:'center', marginTop: 6 },
  primaryBtnDisabled: { opacity: 0.5 },
  primaryBtnText: { color:'#ffffff', fontWeight:'700' },
  
  uploadBox: { backgroundColor:'#F4F6FB', borderRadius:12, padding: 14, marginBottom: 10, borderWidth:1, borderColor:'#E6ECFF' },
  uploadTitle: { color:'#0b1960', fontWeight:'700' },
  uploadSubtitle: { color:'#5B6B95', marginTop: 4 },
  uploadHint: { color:'#8E9BB9', marginTop: 6 },
  uploadCard: { backgroundColor:'#F8FAFF', borderRadius:12, padding:12, marginBottom:14, borderWidth:1, borderColor:'#EEF2FF' },
  fileName: { color:'#5B6B95', marginTop: 6 },
  uploadPreviewWrap: { marginTop: 8 },
  uploadFilled: { justifyContent:'center', alignItems:'center', position:'relative' },
  previewImage: { width: '100%', height: 160, borderRadius: 8 },
  removeBadge: { position:'absolute', top: 6, right: 6, backgroundColor:'#FF6B6B', borderRadius: 12, width:24, height:24, alignItems:'center', justifyContent:'center' },
  removeBadgeText: { color:'#ffffff', fontWeight:'700', fontSize:16, lineHeight:16 },
  reviewTitle: { color:'#0b1960', fontWeight:'700', fontSize:18 },
  reviewSub: { color:'#5B6B95', textAlign:'center', marginTop: 8 },
  statusCard: { backgroundColor:'#ffffff', borderRadius:16, padding:16, marginTop:14, borderWidth:1, borderColor:'#E6ECFF', alignItems:'center' },
  statusIllustration: { width:'100%', height:140, backgroundColor:'#EAF0FF', borderRadius:12, marginBottom: 10, alignItems:'center', justifyContent:'center' },
  circle: { width: 80, height:80, borderRadius:40, borderWidth:6, borderColor:'#8FB2FF', backgroundColor:'#ffffff' },
  checkmark: { width: 70, height:70, borderRadius:35, backgroundColor:'#1DBF73' },
  statusTitle: { color:'#0b1960', fontWeight:'700', fontSize:16, textAlign:'center', marginTop: 4 },
  statusTitleSuccess: { color:'#1DBF73' },
  stepsCard: { backgroundColor:'#ffffff', borderRadius:16, padding:16, marginTop:14, borderWidth:1, borderColor:'#E6ECFF' },
  stepsHeading: { color:'#0b1960', fontWeight:'700', marginBottom:10 },
  stepRow: { flexDirection:'row', alignItems:'center', marginBottom:12 },
  stepIcon: { width:28, height:28, borderRadius:14, marginRight:12 },
  stepIconBlue: { backgroundColor:'#0A43FF' },
  stepIconIndigo: { backgroundColor:'#6667F3' },
  stepIconGreen: { backgroundColor:'#1DBF73' },
  stepIconGrey: { backgroundColor:'#C7CFEC' },
  stepTextWrap: { flex:1 },
  stepTitle: { color:'#0b1960', fontWeight:'700' },
  stepTitleSuccess: { color:'#1DBF73' },
  stepSub: { color:'#5B6B95' },
  outlineBtn: { borderColor:'#3b5bfd', borderWidth:1, borderRadius:12, paddingVertical:12, paddingHorizontal:16, marginTop: 12 },
  outlineBtnAltText: { color:'#3b5bfd', fontWeight:'700' },
  outlineBtnText: { color:'#cfe0ff', fontWeight:'700' },
  verifSteps: { width:'100%', marginTop: 16 },
  verifItem: { color:'#ffffff', marginBottom: 8 },
  verifItemMuted: { color:'#a7b6ff' }
});

export default KYCVerificationScreen;
