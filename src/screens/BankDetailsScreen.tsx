import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, TextInput, Alert, Platform } from 'react-native';
import { moderateScale } from '../utils/responsive';
import { Ionicons } from '@expo/vector-icons';
import BackButton from '../components/BackButton';
import OpusAgentLogo from '../components/OpusAgentLogo';
import BottomTab from '../components/BottomTab';
import { useNavigation } from '@react-navigation/native';
import { getCompanyInfo, getBankAccounts, upsertBankAccount, removeBankAccountById, setBankAccounts } from '../utils/appState';

interface BankAccount {
  id: number;
  accountNumber: string;
  ifscNumber: string;
  accountType: string;
  accountStatus: string;
  createdDate: string;
  bankName: string;
}

const BankDetailsScreen: React.FC = () => {
  const navigation = useNavigation();
  const brandName = getCompanyInfo().companyName || 'BRAND NAME';
  
  const [bankAccounts, setBankAccountsState] = useState<BankAccount[]>([]);

  useEffect(() => {
    const saved = getBankAccounts();
    if (saved.length === 0) {
      setBankAccountsState([{ id: Date.now(), accountNumber:'', ifscNumber:'', accountType:'', accountStatus:'Active', createdDate:'', bankName:'' }]);
    } else {
      setBankAccountsState(saved as any);
    }
  }, []);

  const addBankAccount = (): void => {
    const newAccount: BankAccount = {
      id: Date.now(),
      accountNumber: '',
      ifscNumber: '',
      accountType: '',
      accountStatus: 'Active',
      createdDate: '',
      bankName: ''
    };
    if (bankAccounts.length >= 3) {
      Alert.alert('Limit reached', 'You can save up to 3 bank accounts.');
      return;
    }
    setBankAccountsState([...bankAccounts, newAccount]);
  };

  const removeBankAccount = (id: number): void => {
    if (bankAccounts.length > 1) {
      Alert.alert(
        'Remove Bank Account',
        'Are you sure you want to remove this bank account?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Remove', 
            style: 'destructive',
            onPress: () => { removeBankAccountById(id); setBankAccountsState(bankAccounts.filter(account => account.id !== id)); }
          }
        ]
      );
    } else {
      Alert.alert('Cannot Remove', 'You must have at least one bank account.');
    }
  };

  const updateBankAccount = (id: number, field: keyof BankAccount, value: string): void => {
    setBankAccountsState(bankAccounts.map(account => 
      account.id === id ? { ...account, [field]: value } : account
    ));
  };

  const copyToClipboard = (text: string): void => {
    if (text.trim()) {
      // In a real app, you would use Clipboard API
      console.log('Copied to clipboard:', text);
      Alert.alert('Copied!', 'Information copied to clipboard');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.contentWrap}>
          {/* Header Section */}
          <OpusAgentLogo />
          <Text style={styles.brandName}>{brandName}</Text>
          
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <BackButton style={styles.backButton} color="#0b1960" size={moderateScale(20)} />
              <Text style={styles.headerTitle}>Bank details</Text>
            </View>
            
            <View style={styles.headerRight}>
              <View style={styles.notificationContainer}>
                <Ionicons name="notifications-outline" size={moderateScale(22)} color="#ffffff" />
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationCount}>3</Text>
                </View>
              </View>
              <View style={styles.profilePicture}>
                <Ionicons name="person" size={moderateScale(20)} color="#ffffff" />
              </View>
            </View>
          </View>

          {/* Removed offline pill */}

          {/* Bank Accounts */}
          {bankAccounts.map((account, index) => (
            <View key={account.id} style={styles.mainCard}>
              <View style={styles.cardHeader}>
                <Text style={styles.sectionTitle}>Bank Account {index + 1}</Text>
                {bankAccounts.length > 1 && (
                  <TouchableOpacity 
                    style={styles.removeButton}
                    onPress={() => removeBankAccount(account.id)}
                  >
                    <Ionicons name="trash-outline" size={moderateScale(18)} color="#ff3b30" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Bank Name */}
              <View style={styles.infoRow}>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Bank Name</Text>
                  <TextInput
                    style={styles.textInput}
                    value={account.bankName}
                    onChangeText={(value) => updateBankAccount(account.id, 'bankName', value)}
                    placeholder="Enter bank name"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              {/* Account Number */}
              <View style={styles.infoRow}>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Account Number</Text>
                  <TextInput
                    style={styles.textInput}
                    value={account.accountNumber}
                    onChangeText={(value) => updateBankAccount(account.id, 'accountNumber', value)}
                    placeholder="Enter account number"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                <TouchableOpacity 
                  style={styles.copyButton}
                  onPress={() => copyToClipboard(account.accountNumber)}
                >
                  <Ionicons name="copy-outline" size={moderateScale(18)} color="#6B7280" />
                </TouchableOpacity>
              </View>

              {/* IFSC Number */}
              <View style={styles.infoRow}>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>IFSC Number</Text>
                  <TextInput
                    style={styles.textInput}
                    value={account.ifscNumber}
                    onChangeText={(value) => updateBankAccount(account.id, 'ifscNumber', value)}
                    placeholder="Enter IFSC code"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                <TouchableOpacity 
                  style={styles.copyButton}
                  onPress={() => copyToClipboard(account.ifscNumber)}
                >
                  <Ionicons name="copy-outline" size={moderateScale(18)} color="#6B7280" />
                </TouchableOpacity>
              </View>

              {/* Account Type */}
              <View style={styles.infoRow}>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Account Type</Text>
                  <TextInput
                    style={styles.textInput}
                    value={account.accountType}
                    onChangeText={(value) => updateBankAccount(account.id, 'accountType', value)}
                    placeholder="e.g., Current, Savings"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              {/* Account Status */}
              <View style={styles.infoRow}>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Account Status</Text>
                  <View style={styles.statusContainer}>
                    <View style={styles.statusDot} />
                    <Text style={styles.statusText}>{account.accountStatus}</Text>
                  </View>
                </View>
              </View>

              {/* Created Date */}
              <View style={styles.infoRow}>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Created date</Text>
                  <TextInput
                    style={styles.textInput}
                    value={account.createdDate}
                    onChangeText={(value) => updateBankAccount(account.id, 'createdDate', value)}
                    placeholder="e.g., March 15, 2022"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              {/* Save Button */}
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={() => {
                  upsertBankAccount(account as any);
                  setBankAccounts(bankAccounts as any);
                  Alert.alert('Saved!', 'Bank account information has been saved successfully.');
                }}
              >
                <Ionicons name="checkmark-circle" size={moderateScale(18)} color="#ffffff" style={styles.saveIcon} />
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* Add Another Bank Account Button */}
          <TouchableOpacity style={styles.addBankButton} onPress={addBankAccount}>
            <Ionicons name="add-circle-outline" size={moderateScale(20)} color="#6B7280" style={styles.addIcon} />
            <Text style={styles.addBankText}>Add another bank account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <BottomTab active={'Profile'} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1960',
  },
  scrollView: {
    flex: 1,
  },
  contentWrap: {
    padding: moderateScale(20),
    paddingBottom: moderateScale(100), // Space for bottom tab
  },
  brandName: {
    color: '#ffffff',
    marginTop: moderateScale(12),
    marginBottom: moderateScale(20),
    fontSize: moderateScale(28),
    fontWeight: '700',
    letterSpacing: moderateScale(1),
    fontFamily: Platform.OS === 'android' ? 'sans-serif-bold' : undefined,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(20),
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    backgroundColor: '#e3f2fd',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(12),
  },
  headerTitle: {
    fontSize: moderateScale(20),
    color: '#0b1960',
    fontWeight: '700',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: moderateScale(16),
  },
  notificationContainer: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -moderateScale(6),
    right: -moderateScale(6),
    backgroundColor: '#ff3b30',
    borderRadius: moderateScale(10),
    width: moderateScale(20),
    height: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationCount: {
    color: '#ffffff',
    fontSize: moderateScale(12),
    fontWeight: '700',
  },
  profilePicture: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: '#6573c3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineContainer: {
    alignItems: 'flex-end',
    marginBottom: moderateScale(20),
  },
  offlinePill: {
    backgroundColor: '#ff3b30',
    paddingVertical: moderateScale(6),
    paddingHorizontal: moderateScale(14),
    borderRadius: moderateScale(18),
  },
  offlineText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: moderateScale(14),
  },
  mainCard: {
    backgroundColor: '#ffffff',
    borderRadius: moderateScale(16),
    padding: moderateScale(20),
    marginBottom: moderateScale(16),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(16),
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: '700',
    color: '#111827',
  },
  removeButton: {
    padding: moderateScale(8),
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: moderateScale(14),
    color: '#6B7280',
    marginBottom: moderateScale(4),
  },
  textInput: {
    fontSize: moderateScale(16),
    color: '#111827',
    fontWeight: '500',
    padding: 0,
    margin: 0,
  },
  copyButton: {
    padding: moderateScale(8),
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    backgroundColor: '#26e07f',
    marginRight: moderateScale(8),
  },
  statusText: {
    fontSize: moderateScale(16),
    color: '#111827',
    fontWeight: '500',
  },
  addBankButton: {
    backgroundColor: '#f3f4f6',
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  addIcon: {
    marginRight: moderateScale(8),
  },
  addBankText: {
    color: '#6B7280',
    fontSize: moderateScale(16),
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#26e07f',
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: moderateScale(16),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  saveIcon: {
    marginRight: moderateScale(8),
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: moderateScale(16),
    fontWeight: '700',
  },
});

export default BankDetailsScreen;
