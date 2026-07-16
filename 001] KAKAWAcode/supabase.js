// Supabase 클라이언트 초기화
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://nscqceudajurmlfqhcfm.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_qZ6H135YY9MOqCS1tV4A4g_lLGMPSpk';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
