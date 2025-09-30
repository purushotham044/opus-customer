import React, { useState, useEffect } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { supabase } from '../lib/supabase'

export const SupabaseTest = () => {
  const [status, setStatus] = useState('Testing connection...')
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    testConnection()
  }, [])

  const testConnection = async () => {
    try {
      // Test basic connection
      const { data, error } = await supabase.from('profiles').select('count').limit(1)
      
      if (error) {
        setStatus(`Connection Error: ${error.message}`)
      } else {
        setStatus('✅ Supabase connected successfully!')
      }
    } catch (err) {
      setStatus(`❌ Connection failed: ${err}`)
    }
  }

  const testAuth = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      Alert.alert('Auth Test', user ? `User: ${user.email}` : 'No user logged in')
    } catch (err) {
      Alert.alert('Auth Error', `Error: ${err}`)
    }
  }

  const signUpTest = async () => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: 'test@example.com',
        password: 'testpassword123'
      })
      
      if (error) {
        Alert.alert('Sign Up Error', error.message)
      } else {
        Alert.alert('Sign Up Success', 'Check your email for verification!')
      }
    } catch (err) {
      Alert.alert('Sign Up Error', `Error: ${err}`)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Supabase Connection Test</Text>
      
      <Text style={styles.status}>{status}</Text>
      
      <TouchableOpacity style={styles.button} onPress={testConnection}>
        <Text style={styles.buttonText}>Test Connection</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.button} onPress={testAuth}>
        <Text style={styles.buttonText}>Test Auth</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.button} onPress={signUpTest}>
        <Text style={styles.buttonText}>Test Sign Up</Text>
      </TouchableOpacity>
      
      {user && (
        <View style={styles.userInfo}>
          <Text style={styles.userText}>Logged in as: {user.email}</Text>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  status: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    padding: 15,
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  userInfo: {
    backgroundColor: '#e8f5e8',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
  },
  userText: {
    color: '#2d5a2d',
    fontSize: 14,
    textAlign: 'center',
  },
})
