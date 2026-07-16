-- ============================================
-- subscribers 테이블 생성 스크립트 (뉴스레터 구독)
-- 대상: Supabase (PostgreSQL)
-- ============================================

CREATE TABLE IF NOT EXISTS subscribers (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email       VARCHAR(255) NOT NULL UNIQUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- RLS(Row Level Security) 및 정책
-- ============================================
-- 이메일 목록은 공개 조회를 허용하지 않고, 등록(INSERT)만 누구나 가능하게 합니다.
-- 조회/수정/삭제는 Supabase 대시보드(관리자 권한)에서만 처리합니다.

ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public insert access on subscribers"
ON subscribers
FOR INSERT
TO public
WITH CHECK (true);
