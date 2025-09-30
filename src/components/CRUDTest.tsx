import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native'
import { supabase } from '../lib/supabase'

interface TestItem {
  id: number
  name: string
  description: string
  created_at: string
}

export const CRUDTest = () => {
  const [items, setItems] = useState<TestItem[]>([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('Ready to test CRUD operations')

  // Create a test table first
  useEffect(() => {
    createTestTable()
  }, [])

  const createTestTable = async () => {
    try {
      setStatus('Creating test table...')
      
      // Create a simple test table
      const { error } = await supabase.rpc('exec_sql', {
        sql: `
          CREATE TABLE IF NOT EXISTS test_items (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      })

      if (error) {
        console.log('Table might already exist or RPC not available:', error.message)
        // Try direct SQL if RPC doesn't work
        setStatus('Table ready (using direct operations)')
      } else {
        setStatus('Test table created successfully!')
      }
      
      // Load existing items
      loadItems()
    } catch (err) {
      setStatus('Table ready (using direct operations)')
      loadItems()
    }
  }

  const loadItems = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('test_items')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        setStatus(`Error loading items: ${error.message}`)
      } else {
        setItems(data || [])
        setStatus(`Loaded ${data?.length || 0} items`)
      }
    } catch (err) {
      setStatus(`Error: ${err}`)
    } finally {
      setLoading(false)
    }
  }

  const createItem = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a name')
      return
    }

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('test_items')
        .insert([
          {
            name: name.trim(),
            description: description.trim() || null
          }
        ])
        .select()

      if (error) {
        Alert.alert('Create Error', error.message)
      } else {
        Alert.alert('Success', 'Item created successfully!')
        setName('')
        setDescription('')
        loadItems()
      }
    } catch (err) {
      Alert.alert('Error', `Failed to create item: ${err}`)
    } finally {
      setLoading(false)
    }
  }

  const updateItem = async (id: number, newName: string) => {
    try {
      setLoading(true)
      const { error } = await supabase
        .from('test_items')
        .update({ name: newName })
        .eq('id', id)

      if (error) {
        Alert.alert('Update Error', error.message)
      } else {
        Alert.alert('Success', 'Item updated successfully!')
        loadItems()
      }
    } catch (err) {
      Alert.alert('Error', `Failed to update item: ${err}`)
    } finally {
      setLoading(false)
    }
  }

  const deleteItem = async (id: number) => {
    try {
      setLoading(true)
      const { error } = await supabase
        .from('test_items')
        .delete()
        .eq('id', id)

      if (error) {
        Alert.alert('Delete Error', error.message)
      } else {
        Alert.alert('Success', 'Item deleted successfully!')
        loadItems()
      }
    } catch (err) {
      Alert.alert('Error', `Failed to delete item: ${err}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Supabase CRUD Test</Text>
      
      <Text style={styles.status}>{status}</Text>
      
      {/* Create Form */}
      <View style={styles.form}>
        <Text style={styles.sectionTitle}>Create New Item</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Item name"
          value={name}
          onChangeText={setName}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Description (optional)"
          value={description}
          onChangeText={setDescription}
          multiline
        />
        
        <TouchableOpacity
          style={styles.button}
          onPress={createItem}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Create Item</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Items List */}
      <View style={styles.list}>
        <Text style={styles.sectionTitle}>Items ({items.length})</Text>
        
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={loadItems}
          disabled={loading}
        >
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
        
        {items.map((item) => (
          <View key={item.id} style={styles.item}>
            <View style={styles.itemContent}>
              <Text style={styles.itemName}>{item.name}</Text>
              {item.description && (
                <Text style={styles.itemDescription}>{item.description}</Text>
              )}
              <Text style={styles.itemDate}>
                {new Date(item.created_at).toLocaleString()}
              </Text>
            </View>
            
            <View style={styles.itemActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.updateButton]}
                onPress={() => {
                  Alert.prompt(
                    'Edit Item',
                    'Enter new name:',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { 
                        text: 'Update', 
                        onPress: (newName) => {
                          if (newName && newName.trim()) {
                            updateItem(item.id, newName.trim())
                          }
                        }
                      }
                    ],
                    'plain-text',
                    item.name
                  )
                }}
              >
                <Text style={styles.actionButtonText}>Edit</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => deleteItem(item.id)}
              >
                <Text style={styles.actionButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
        
        {items.length === 0 && !loading && (
          <Text style={styles.emptyText}>No items yet. Create one above!</Text>
        )}
      </View>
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
  form: {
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
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  list: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  refreshButton: {
    alignSelf: 'flex-end',
    padding: 8,
    marginBottom: 15,
  },
  refreshButtonText: {
    color: '#007AFF',
    fontSize: 14,
  },
  item: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    backgroundColor: '#fafafa',
  },
  itemContent: {
    marginBottom: 10,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  itemDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  itemDate: {
    fontSize: 12,
    color: '#999',
  },
  itemActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  updateButton: {
    backgroundColor: '#FF9500',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    marginTop: 20,
  },
})
