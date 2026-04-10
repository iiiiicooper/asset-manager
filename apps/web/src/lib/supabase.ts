import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
})

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          user_id: string
          name: string
          icon: string | null
          color: string | null
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          icon?: string | null
          color?: string | null
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          icon?: string | null
          color?: string | null
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
      }
      locations: {
        Row: {
          id: string
          user_id: string
          name: string
          address: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          address?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          address?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      assets: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          type: 'hardware' | 'cloud_service' | 'saas_subscription' | 'sim_card' | 'other'
          category_id: string | null
          status: 'active' | 'inactive' | 'maintenance' | 'sold' | 'lost'
          location_id: string | null
          purchase_date: string | null
          purchase_price: number | null
          currency: string
          vendor: string | null
          warranty_end_date: string | null
          specs: Record<string, unknown>
          is_subscription: boolean
          billing_cycle: string | null
          next_billing_date: string | null
          subscription_url: string | null
          account_email: string | null
          account_username: string | null
          tags: string[] | null
          images: string[] | null
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          type: 'hardware' | 'cloud_service' | 'saas_subscription' | 'sim_card' | 'other'
          category_id?: string | null
          status?: 'active' | 'inactive' | 'maintenance' | 'sold' | 'lost'
          location_id?: string | null
          purchase_date?: string | null
          purchase_price?: number | null
          currency?: string
          vendor?: string | null
          warranty_end_date?: string | null
          specs?: Record<string, unknown>
          is_subscription?: boolean
          billing_cycle?: string | null
          next_billing_date?: string | null
          subscription_url?: string | null
          account_email?: string | null
          account_username?: string | null
          tags?: string[] | null
          images?: string[] | null
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          type?: 'hardware' | 'cloud_service' | 'saas_subscription' | 'sim_card' | 'other'
          category_id?: string | null
          status?: 'active' | 'inactive' | 'maintenance' | 'sold' | 'lost'
          location_id?: string | null
          purchase_date?: string | null
          purchase_price?: number | null
          currency?: string
          vendor?: string | null
          warranty_end_date?: string | null
          specs?: Record<string, unknown>
          is_subscription?: boolean
          billing_cycle?: string | null
          next_billing_date?: string | null
          subscription_url?: string | null
          account_email?: string | null
          account_username?: string | null
          tags?: string[] | null
          images?: string[] | null
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
      }
      costs: {
        Row: {
          id: string
          user_id: string
          asset_id: string | null
          amount: number
          currency: string
          cost_type: string | null
          paid_date: string
          notes: string | null
          receipt_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          asset_id?: string | null
          amount: number
          currency?: string
          cost_type?: string | null
          paid_date: string
          notes?: string | null
          receipt_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          asset_id?: string | null
          amount?: number
          currency?: string
          cost_type?: string | null
          paid_date?: string
          notes?: string | null
          receipt_url?: string | null
          created_at?: string
        }
      }
      reminders: {
        Row: {
          id: string
          user_id: string
          asset_id: string | null
          title: string
          description: string | null
          reminder_date: string
          reminder_type: string | null
          is_completed: boolean
          completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          asset_id?: string | null
          title: string
          description?: string | null
          reminder_date: string
          reminder_type?: string | null
          is_completed?: boolean
          completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          asset_id?: string | null
          title?: string
          description?: string | null
          reminder_date?: string
          reminder_type?: string | null
          is_completed?: boolean
          completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
