import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://mnrjyowjjtlqhbqactcp.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_ZhI-Qk-RUjo2ul-T1w-97w_jDuu7vVI';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false
  }
});
