-- ============================================
-- shop_reports 테이블 생성 스크립트 (매장 정보 수정 제보)
-- 대상: Supabase (PostgreSQL)
-- ============================================

CREATE TABLE IF NOT EXISTS shop_reports (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    shop_name   VARCHAR(200) NOT NULL,
    message     TEXT NOT NULL,
    contact     VARCHAR(200),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- RLS(Row Level Security) 및 정책
-- ============================================
-- 제보 내용은 공개 조회를 허용하지 않고, 등록(INSERT)만 누구나 가능하게 합니다.
-- 확인/처리는 Supabase 대시보드(관리자 권한)에서만 합니다.

ALTER TABLE shop_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public insert access on shop_reports"
ON shop_reports
FOR INSERT
TO public
WITH CHECK (true);
