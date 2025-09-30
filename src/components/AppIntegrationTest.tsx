import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native'
import { AppServices } from '../services/appServices'
import { supabase } from '../lib/supabase'

export const AppIntegrationTest = () => {
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('Ready to test app integration')
  const [profile, setProfile] = useState<any>(null)
  const [services, setServices] = useState<any[]>([])

  const testDatabaseConnection = async () => {
    try {
      setLoading(true)
      setStatus('Testing database connection...')
      
      // Test basic connection
      const { data, error } = await supabase
        .from('profiles')
        .select('count')
        .limit(1)
      
      if (error) {
        setStatus(`Database connection failed: ${error.message}`)
      } else {
        setStatus('✅ Database connection successful!')
      }
    } catch (err) {
      setStatus(`❌ Connection error: ${err}`)
    } finally {
      setLoading(false)
    }
  }

  const testProfileAccess = async () => {
    try {
      setLoading(true)
      setStatus('Testing profile access...')
      
      const profileData = await AppServices.getCurrentProfile()
      
      if (profileData) {
        setProfile(profileData)
        setStatus('✅ Profile access successful!')
      } else {
        setStatus('ℹ️ No profile found (user not authenticated)')
      }
    } catch (err) {
      setStatus(`❌ Profile access error: ${err}`)
    } finally {
      setLoading(false)
    }
  }

  const testServiceCreation = async () => {
    try {
      setLoading(true)
      setStatus('Testing service creation...')
      
      const testService = await AppServices.createService({
        service_name: 'Test Service',
        service_type: 'consultation',
        description: 'This is a test service'
      })
      
      if (testService) {
        setStatus('✅ Service creation successful!')
        // Refresh services list
        const servicesList = await AppServices.getUserServices()
        setServices(servicesList)
      } else {
        setStatus('❌ Service creation failed')
      }
    } catch (err) {
      setStatus(`❌ Service creation error: ${err}`)
    } finally {
      setLoading(false)
    }
  }

  const testServicesList = async () => {
    try {
      setLoading(true)
      setStatus('Loading user services...')
      
      const servicesList = await AppServices.getUserServices()
      setServices(servicesList)
      setStatus(`✅ Loaded ${servicesList.length} services`)
    } catch (err) {
      setStatus(`❌ Services list error: ${err}`)
    } finally {
      setLoading(false)
    }
  }

  const testStorageBucket = async () => {
    try {
      setLoading(true)
      setStatus('Testing storage bucket...')
      
      const success = await AppServices.createStorageBucket()
      
      if (success) {
        setStatus('✅ Storage bucket created/verified!')
      } else {
        setStatus('ℹ️ Storage bucket might already exist')
      }
    } catch (err) {
      setStatus(`❌ Storage error: ${err}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Opus App Integration Test</Text>
      
      <Text style={styles.status}>{status}</Text>
      
      {/* Test Buttons */}
      <View style={styles.testSection}>
        <Text style={styles.sectionTitle}>Database Tests</Text>
        
        <TouchableOpacity
          style={styles.button}
          onPress={testDatabaseConnection}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Test Database Connection</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.button}
          onPress={testProfileAccess}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Test Profile Access</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.button}
          onPress={testServiceCreation}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Test Service Creation</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.button}
          onPress={testServicesList}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Load User Services</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.button}
          onPress={testStorageBucket}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Test Storage Bucket</Text>
        </TouchableOpacity>
      </View>

      {/* Profile Info */}
      {profile && (
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Current Profile</Text>
          <Text style={styles.infoText}>Email: {profile.email}</Text>
          <Text style={styles.infoText}>Name: {profile.full_name || 'Not set'}</Text>
          <Text style={styles.infoText}>Created: {new Date(profile.created_at).toLocaleDateString()}</Text>
        </View>
      )}

      {/* Services List */}
      {services.length > 0 && (
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>User Services ({services.length})</Text>
          {services.map((service, index) => (
            <View key={service.id} style={styles.serviceItem}>
              <Text style={styles.serviceName}>{service.service_name}</Text>
              <Text style={styles.serviceType}>Type: {service.service_type}</Text>
              <Text style={styles.serviceStatus}>Status: {service.status}</Text>
              <Text style={styles.serviceDate}>
                {new Date(service.submitted_at).toLocaleDateString()}
              </Text>
            </View>
          ))}
        </View>
      )}

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Testing...</Text>
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  status: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    padding: 10,
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  testSection: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#333',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  serviceItem: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    backgroundColor: '#fafafa',
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  serviceType: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  serviceStatus: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  serviceDate: {
    fontSize: 12,
    color: '#999',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
})
