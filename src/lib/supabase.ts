import { createClient } from '@supabase/supabase-js'

// Supabase project credentials
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://czkpjvtqgwgkgvcvahyb.supabase.co'
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6a3BqdnRxZ3dna2d2Y3ZhaHliIiwicm9sZSI6ImN6a3BqdnRxZ3dna2d2Y3ZhaHliIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY3MTY4NDksImV4cCI6MjA3MjI5Mjg0OX0.aVr6H3e7psnoxMI8Vnp60B1EX_6h6ZKd0a2uQSbqcJc'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types for Opus app
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      services: {
        Row: {
          id: number
          user_id: string
          service_name: string
          service_type: string
          description: string | null
          status: string
          submitted_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          service_name: string
          service_type: string
          description?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string
        }
        Update: {
          service_name?: string
          service_type?: string
          description?: string | null
          status?: string
          updated_at?: string
        }
      }
      documents: {
        Row: {
          id: number
          user_id: string
          service_id: number | null
          document_type: string
          file_url: string
          file_name: string
          uploaded_at: string
        }
        Insert: {
          user_id: string
          service_id?: number | null
          document_type: string
          file_url: string
          file_name: string
          uploaded_at?: string
        }
        Update: {
          document_type?: string
          file_url?: string
          file_name?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// Helper functions for common operations
export const auth = {
  // Sign up with email and password
  signUp: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    return { data, error }
  },

  // Sign in with email and password
  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  },

  // Sign out
  signOut: async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
  },

  // Get current user
  getCurrentUser: async () => {
    const { data: { user } } = await supabase.auth.getUser()
    return user
  },

  // Listen to auth changes
  onAuthStateChange: (callback: (event: string, session: any) => void) => {
    return supabase.auth.onAuthStateChange(callback)
  }
}

export default supabase
