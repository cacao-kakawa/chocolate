// Supabase 클라이언트 초기화
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// TODO: 아래 값을 Supabase 프로젝트의 URL, anon key로 교체하세요.
// Supabase 대시보드 > Project Settings > API 에서 확인 가능합니다.
const SUPABASE_URL = 'https://nscqceudajurmlfqhcfm.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_qZ6H135YY9MOqCS1tV4A4g_lLGMPSpk';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
