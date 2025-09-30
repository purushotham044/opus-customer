import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, TextInput, Image, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import BackButton from '../components/BackButton';
import { moderateScale } from '../utils/responsive';
import { getEmployees, removeEmployee as removeEmployeeFromState } from '../utils/appState';
import { LinearGradient } from 'expo-linear-gradient';

type Employee = {
  id: string;
  name: string;
  role: string;
  phone: string;
  email?: string;
  status: 'active' | 'inactive';
  avatar?: string;
  photo?: string | null;
};

const mockEmployees: Employee[] = [];

const EmployeeDetailsScreen: React.FC = () => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [employees, setEmployees] = useState<Employee[]>(getEmployees() as unknown as Employee[]);

  useEffect(() => {
    const unsubscribe = (navigation as any).addListener?.('focus', () => {
      setEmployees(getEmployees() as unknown as Employee[]);
    });
    return unsubscribe;
  }, [navigation]);

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const removeEmployee = (id: string) => {
    Alert.alert('Remove employee?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => { removeEmployeeFromState(id); setEmployees(getEmployees() as unknown as Employee[]); } },
    ]);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <LinearGradient colors={["#0A0F4A", "#001973"]} start={{x:0,y:0}} end={{x:0,y:1}} style={styles.gradientBg}>
      <SafeAreaView style={styles.container}>
        <View style={styles.headerRow}>
          <BackButton style={styles.backBtn} color="#ffffff" size={moderateScale(22)} />
          <Text style={styles.headerTitle}>Employee Details</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search employees by name or role..."
              placeholderTextColor="#8E9BB9"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            
            <TouchableOpacity 
              style={styles.addEmployeeBtn}
              onPress={() => (navigation as any).navigate('AddNewEmployee')}
              activeOpacity={0.8}
            >
              <Text style={styles.addEmployeeBtnText}>Add new employee</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>All Employees</Text>

            {filteredEmployees.map(employee => (
              <View key={employee.id} style={styles.employeeCard}>
                <View style={styles.employeeInfo}>
                  <View style={styles.avatarContainer}>
                    {employee.photo ? (
                      <Image source={{ uri: employee.photo }} style={{ width: '100%', height: '100%', borderRadius: moderateScale(24) }} />
                    ) : employee.avatar ? (
                      <Text style={styles.avatarText}>{employee.avatar}</Text>
                    ) : (
                      <Ionicons name="person" size={moderateScale(20)} color="#3B5BFD" />
                    )}
                  </View>
                  <View style={styles.employeeDetails}>
                    <Text style={styles.employeeName}>{employee.name}</Text>
                    <Text style={styles.employeeRole}>{employee.role}</Text>
                    <View style={styles.statusRow}>
                      <View style={[styles.statusDot, { backgroundColor: employee.status === 'active' ? '#4CAF50' : '#F44336' }]} />
                      <Text style={styles.statusText}>{employee.status === 'active' ? 'Active' : 'Inactive'}</Text>
                    </View>
                    <View style={styles.phoneRow}>
                      <Ionicons name="call" size={moderateScale(14)} color="#666" />
                      <Text style={styles.phoneText}>{employee.phone}</Text>
                    </View>
                  </View>
                </View>
                <TouchableOpacity 
                  style={styles.removeBtn}
                  onPress={() => removeEmployee(employee.id)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.removeBtnText}>Remove</Text>
                </TouchableOpacity>
              </View>
            ))}

            {filteredEmployees.length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons name="people-outline" size={moderateScale(48)} color="#8E9BB9" />
                <Text style={styles.emptyStateText}>No employees found</Text>
                <Text style={styles.emptyStateSubtext}>Try adjusting your search or add a new employee</Text>
              </View>
            )}
          </View>
        </ScrollView>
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
  card: { backgroundColor: '#ffffff', borderRadius: moderateScale(16), padding: moderateScale(16) },
  searchInput: { 
    height: moderateScale(48), 
    borderRadius: moderateScale(12), 
    backgroundColor: '#F4F6FB', 
    paddingHorizontal: moderateScale(12), 
    color: '#000000', 
    borderWidth: 1, 
    borderColor: '#E6ECFF',
    marginBottom: moderateScale(16)
  },
  addEmployeeBtn: { 
    backgroundColor: '#3B5BFD', 
    borderRadius: moderateScale(12), 
    paddingVertical: moderateScale(14), 
    alignItems: 'center', 
    marginBottom: moderateScale(20) 
  },
  addEmployeeBtnText: { color: '#ffffff', fontWeight: '700', fontSize: moderateScale(16) },
  sectionTitle: { color: '#0b1960', fontWeight: '800', fontSize: moderateScale(18), marginBottom: moderateScale(16) },
  employeeCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingVertical: moderateScale(12), 
    borderBottomWidth: 1, 
    borderBottomColor: '#F0F0F0' 
  },
  employeeInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatarContainer: { 
    width: moderateScale(48), 
    height: moderateScale(48), 
    borderRadius: moderateScale(24), 
    backgroundColor: '#EAF0FF', 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: moderateScale(12) 
  },
  avatarText: { color: '#3B5BFD', fontWeight: '700', fontSize: moderateScale(16) },
  employeeDetails: { flex: 1 },
  employeeName: { color: '#0b1960', fontWeight: '700', fontSize: moderateScale(16), marginBottom: moderateScale(2) },
  employeeRole: { color: '#666', fontSize: moderateScale(14), marginBottom: moderateScale(4) },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: moderateScale(4) },
  statusDot: { width: moderateScale(8), height: moderateScale(8), borderRadius: moderateScale(4), marginRight: moderateScale(6) },
  statusText: { color: '#666', fontSize: moderateScale(12), textTransform: 'capitalize' },
  phoneRow: { flexDirection: 'row', alignItems: 'center' },
  phoneText: { color: '#666', fontSize: moderateScale(12), marginLeft: moderateScale(4) },
  removeBtn: { 
    backgroundColor: '#F44336', 
    borderRadius: moderateScale(8), 
    paddingHorizontal: moderateScale(12), 
    paddingVertical: moderateScale(6) 
  },
  removeBtnText: { color: '#ffffff', fontWeight: '600', fontSize: moderateScale(12) },
  emptyState: { alignItems: 'center', paddingVertical: moderateScale(40) },
  emptyStateText: { color: '#8E9BB9', fontWeight: '600', fontSize: moderateScale(16), marginTop: moderateScale(12) },
  emptyStateSubtext: { color: '#8E9BB9', fontSize: moderateScale(14), marginTop: moderateScale(4), textAlign: 'center' },
});

export default EmployeeDetailsScreen;