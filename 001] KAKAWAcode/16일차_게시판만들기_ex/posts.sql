-- ============================================
-- posts 테이블 생성 스크립트
-- 대상: Supabase (PostgreSQL)
-- ============================================

CREATE TABLE IF NOT EXISTS posts (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title       VARCHAR(200) NOT NULL,
    writer      VARCHAR(50) NOT NULL,
    content     TEXT NOT NULL,
    view_count  INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_posts_view_count_non_negative CHECK (view_count >= 0)
);

-- ============================================
-- 컬럼 설명
-- ============================================
-- id          : 게시글 고유 번호 (자동 증가, 기본 키)
-- title       : 게시글 제목 (최대 200자, 필수 입력)
-- writer      : 작성자 이름 (최대 50자, 필수 입력)
-- content     : 게시글 본문 내용 (길이 제한 없음, 필수 입력)
-- view_count  : 조회수 (정수, 기본값 0, 0 이상만 허용)
-- created_at  : 게시글 생성 일시 (기본값 현재 시각)
-- updated_at  : 게시글 수정 일시 (기본값 현재 시각)

-- ============================================
-- RLS(Row Level Security) 및 정책
-- ============================================
-- Supabase는 테이블 생성 시 RLS가 꺼져 있으면 REST API(select 등) 요청이
-- 기본적으로 차단되지 않지만, 보안을 위해 RLS를 켜고 필요한 정책만 허용합니다.

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- 누구나(비로그인 포함) 게시글을 조회(SELECT)할 수 있도록 허용
CREATE POLICY "Allow public read access on posts"
ON posts
FOR SELECT
TO public
USING (true);

-- 누구나(비로그인 포함) 게시글을 등록(INSERT)할 수 있도록 허용
CREATE POLICY "Allow public insert access on posts"
ON posts
FOR INSERT
TO public
WITH CHECK (true);

-- 누구나(비로그인 포함) 게시글을 수정(UPDATE)할 수 있도록 허용
-- (상세 조회 시 조회수 증가, 게시글 수정 기능에 필요)
CREATE POLICY "Allow public update access on posts"
ON posts
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

-- 누구나(비로그인 포함) 게시글을 삭제(DELETE)할 수 있도록 허용
CREATE POLICY "Allow public delete access on posts"
ON posts
FOR DELETE
TO public
USING (true);

-- ============================================
-- comments 테이블 생성 스크립트
-- 대상: Supabase (PostgreSQL)
-- ============================================

CREATE TABLE IF NOT EXISTS comments (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    post_id     BIGINT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    writer      VARCHAR(50) NOT NULL,
    content     TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- 컬럼 설명 (comments)
-- ============================================
-- id          : 댓글 고유 번호 (자동 증가, 기본 키)
-- post_id     : 댓글이 속한 게시글 번호 (posts.id 참조 외래 키)
--               참조하는 게시글이 삭제되면 해당 댓글도 함께 삭제됨(ON DELETE CASCADE)
-- writer      : 댓글 작성자 이름 (최대 50자, 필수 입력)
-- content     : 댓글 내용 (길이 제한 없음, 필수 입력)
-- created_at  : 댓글 생성 일시 (기본값 현재 시각)
-- updated_at  : 댓글 수정 일시 (기본값 현재 시각)

-- ============================================
-- RLS(Row Level Security) 및 정책 (comments)
-- ============================================

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- 누구나(비로그인 포함) 댓글을 조회(SELECT)할 수 있도록 허용
CREATE POLICY "Allow public read access on comments"
ON comments
FOR SELECT
TO public
USING (true);

-- 누구나(비로그인 포함) 댓글을 등록(INSERT)할 수 있도록 허용
CREATE POLICY "Allow public insert access on comments"
ON comments
FOR INSERT
TO public
WITH CHECK (true);

-- 누구나(비로그인 포함) 댓글을 수정(UPDATE)할 수 있도록 허용
CREATE POLICY "Allow public update access on comments"
ON comments
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

-- 누구나(비로그인 포함) 댓글을 삭제(DELETE)할 수 있도록 허용
CREATE POLICY "Allow public delete access on comments"
ON comments
FOR DELETE
TO public
USING (true);

