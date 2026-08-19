// supabase.js
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Replace with your Supabase project credentials
const SUPABASE_URL = 'https://fteahgheybrzrbdvxjeq.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ0ZWFoZ2hleWJyenJiZHZ4amVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUzNTcxMTUsImV4cCI6MjA5MDkzMzExNX0.cT3QfWnUNl9qhCDeTB3uSXn3mVTpuUDNQWdYeqpR-yk';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});