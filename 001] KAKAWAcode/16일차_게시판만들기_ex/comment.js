// comment.js
// 게시글 상세보기 페이지의 댓글 기능 스크립트
// 1) 페이지가 열리면 이 게시글에 달린 댓글 목록을 조회해서 보여주고,
// 2) 댓글 등록 버튼을 누르면 새 댓글을 저장한 뒤 목록을 다시 불러옵니다.

import { supabase } from './supabase.js';

// 화면에 있는 요소들을 미리 찾아서 변수에 저장해 둡니다.
const commentFormEl = document.getElementById('comment-form');
const writerEl = document.getElementById('comment-writer');
const contentEl = document.getElementById('comment-content');
const commentErrorEl = document.getElementById('comment-error');
const commentListEl = document.getElementById('comment-list');
const commentEmptyEl = document.getElementById('comment-empty');

// 현재 URL에서 게시글 번호(id)를 읽어옵니다.
// 예: detail.html?id=3 이면 postId는 "3"이 되고, 이 값이 댓글의 post_id로 사용됩니다.
const params = new URLSearchParams(window.location.search);
const postId = params.get('id');

// 현재 "수정 모드"로 열려 있는 댓글의 id (수정 중이 아니면 null)
// 수정 버튼을 누른 댓글만 입력창(textarea)으로 바뀌어 보이도록 하기 위해 사용합니다.
let editingCommentId = null;

// 가장 최근에 조회한 댓글 목록을 기억해 두는 캐시
// 수정/취소 버튼을 눌렀을 때 서버에 다시 묻지 않고 화면만 다시 그리는 데 사용합니다.
let commentsCache = [];

// 오류 메시지를 화면에 보여주는 함수
function showError(message) {
    commentErrorEl.textContent = message;
    commentErrorEl.hidden = false;
}

// 오류 메시지를 화면에서 숨기는 함수
function hideError() {
    commentErrorEl.textContent = '';
    commentErrorEl.hidden = true;
}

// 날짜를 "YYYY-MM-DD HH:mm" 형태로 보기 좋게 바꿔주는 함수
function formatDate(dateString) {
    const date = new Date(dateString);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const mi = String(date.getMinutes()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}

// HTML 특수문자를 이스케이프해서 화면에 그대로 텍스트로만 보이게 만드는 함수 (XSS 방지)
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
}

// 댓글 목록을 화면에 그려주는 함수
function renderComments(comments) {
    commentListEl.innerHTML = '';

    // 댓글이 하나도 없으면 안내 문구만 보여주고 끝냅니다.
    if (!comments || comments.length === 0) {
        commentEmptyEl.hidden = false;
        return;
    }

    commentEmptyEl.hidden = true;

    comments.forEach((comment) => {
        const li = document.createElement('li');
        li.className = 'comment-item';
        // 나중에 수정/취소 버튼을 눌렀을 때 "어떤 댓글인지" 알 수 있도록
        // 댓글 id를 data 속성에 저장해 둡니다.
        li.dataset.id = comment.id;

        // 현재 이 댓글이 수정 모드인지 확인합니다.
        const isEditing = String(comment.id) === String(editingCommentId);

        if (isEditing) {
            // 수정 모드: 내용 부분이 textarea + 저장/취소 버튼으로 바뀝니다.
            li.innerHTML = `
                <div class="comment-meta">
                    <span class="comment-writer">${escapeHtml(comment.writer)}</span>
                    <span class="comment-date">${formatDate(comment.created_at)}</span>
                </div>
                <textarea class="comment-edit-textarea" rows="3">${escapeHtml(comment.content)}</textarea>
                <div class="comment-item-actions">
                    <button type="button" class="btn btn-primary comment-save-btn">저장</button>
                    <button type="button" class="btn comment-cancel-btn">취소</button>
                </div>
            `;
        } else {
            // 일반 모드: 댓글 내용과 수정 버튼을 보여줍니다.
            li.innerHTML = `
                <div class="comment-meta">
                    <span class="comment-writer">${escapeHtml(comment.writer)}</span>
                    <span class="comment-date">${formatDate(comment.created_at)}</span>
                </div>
                <p class="comment-content">${escapeHtml(comment.content)}</p>
                <div class="comment-item-actions">
                    <button type="button" class="btn comment-edit-btn">수정</button>
                    <button type="button" class="btn btn-danger comment-delete-btn">삭제</button>
                </div>
            `;
        }

        commentListEl.appendChild(li);
    });
}

// 댓글 목록을 Supabase에서 조회하는 함수
// async 함수로 만들어야 내부에서 await(비동기 대기)를 사용할 수 있습니다.
async function fetchComments() {
    try {
        hideError();

        // comments 테이블에서 post_id가 현재 게시글 id와 같은 댓글만 조회하고,
        // 등록일(created_at) 기준으로 오래된 순서대로 정렬합니다.
        const { data, error } = await supabase
            .from('comments')
            .select('*')
            .eq('post_id', postId)
            .order('created_at', { ascending: true });

        // 조회 중 오류가 발생하면 catch 블록으로 넘어가도록 던져줍니다.
        if (error) {
            throw error;
        }

        commentsCache = data || [];
        renderComments(commentsCache);
    } catch (err) {
        console.error('댓글 조회 중 오류 발생:', err);
        showError(`댓글을 불러오는 중 오류가 발생했습니다: ${err.message}`);
    }
}

// 댓글 등록 폼이 제출(submit)될 때 실행되는 함수
async function handleCommentSubmit(event) {
    // form의 기본 동작(새로고침)을 막습니다.
    event.preventDefault();

    hideError();

    // 입력값의 앞뒤 공백을 제거합니다.
    const writer = writerEl.value.trim();
    const content = contentEl.value.trim();

    // 필수 입력값 검사: 작성자와 댓글 내용은 반드시 입력해야 합니다.
    if (!writer || !content) {
        showError('작성자와 댓글 내용을 모두 입력해 주세요.');
        return;
    }

    try {
        // comments 테이블에 새 댓글을 추가합니다.
        // post_id에는 URL에서 읽어온 현재 게시글 번호를 그대로 넣습니다.
        const { error } = await supabase
            .from('comments')
            .insert([
                {
                    post_id: postId,
                    writer: writer,
                    content: content,
                },
            ]);

        // 등록 중 오류가 발생하면 catch 블록으로 넘어가도록 던져줍니다.
        if (error) {
            throw error;
        }

        // 등록이 끝나면 입력창을 비우고, 댓글 목록을 다시 불러와서 새 댓글이 보이게 합니다.
        writerEl.value = '';
        contentEl.value = '';
        await fetchComments();
    } catch (err) {
        console.error('댓글 등록 중 오류 발생:', err);
        showError(`댓글 등록 중 오류가 발생했습니다: ${err.message}`);
    }
}

// 수정 버튼 클릭 시 실행되는 함수
// 댓글 id로 최신 내용을 다시 조회(select)한 뒤, 그 댓글만 수정 모드로 전환합니다.
async function handleEditClick(commentId) {
    try {
        hideError();

        // comments 테이블에서 id가 일치하는 댓글 하나를 조회합니다.
        const { data: comment, error } = await supabase
            .from('comments')
            .select('*')
            .eq('id', commentId)
            .single();

        if (error) {
            throw error;
        }

        if (!comment) {
            showError('댓글을 찾을 수 없습니다.');
            return;
        }

        // 수정 모드로 전환하고, 화면을 다시 그립니다.
        editingCommentId = comment.id;
        renderComments(commentsCache);
    } catch (err) {
        console.error('댓글 조회 중 오류 발생:', err);
        showError(`댓글을 불러오는 중 오류가 발생했습니다: ${err.message}`);
    }
}

// 취소 버튼 클릭 시 실행되는 함수: 수정 모드를 끄고 원래 화면으로 되돌립니다.
function handleCancelClick() {
    editingCommentId = null;
    renderComments(commentsCache);
}

// 저장 버튼 클릭 시 실행되는 함수: 수정한 내용을 Supabase에 반영합니다.
async function handleSaveClick(commentId, newContent) {
    const content = newContent.trim();

    // 댓글 내용은 필수 입력입니다.
    if (!content) {
        showError('댓글 내용을 입력해 주세요.');
        return;
    }

    try {
        hideError();

        // comments 테이블에서 id가 일치하는 댓글의 내용을 수정합니다.
        // updated_at은 수정 시각을 현재 시각으로 갱신합니다.
        const { error } = await supabase
            .from('comments')
            .update({
                content: content,
                updated_at: new Date().toISOString(),
            })
            .eq('id', commentId);

        if (error) {
            throw error;
        }

        // 수정이 끝났으니 수정 모드를 끄고, 댓글 목록을 다시 조회해 화면에 반영합니다.
        editingCommentId = null;
        await fetchComments();
    } catch (err) {
        console.error('댓글 수정 중 오류 발생:', err);
        showError(`댓글 수정 중 오류가 발생했습니다: ${err.message}`);
    }
}

// 삭제 버튼 클릭 시 실행되는 함수
// async 함수로 만들어야 내부에서 await(비동기 대기)를 사용할 수 있습니다.
async function handleDeleteClick(commentId) {
    // 1) confirm()으로 삭제 여부를 먼저 확인합니다.
    //    사용자가 "확인"을 누르면 true, "취소"를 누르면 false가 반환됩니다.
    const confirmed = confirm('댓글을 삭제하시겠습니까?');

    // 취소를 눌렀다면 더 진행하지 않고 함수를 종료합니다.
    if (!confirmed) {
        return;
    }

    try {
        hideError();

        // 2) comments 테이블에서 id가 일치하는 댓글을 삭제합니다.
        //    delete()는 삭제 명령을 만들고, eq('id', commentId)는
        //    "id 컬럼 값이 commentId와 같은 행만" 삭제하도록 조건을 지정합니다.
        const { error } = await supabase
            .from('comments')
            .delete()
            .eq('id', commentId);

        // 삭제 중 오류가 발생하면 catch 블록으로 넘어가도록 던져줍니다.
        if (error) {
            throw error;
        }

        // 3) 삭제가 성공했으니 댓글 목록을 다시 조회해서 화면에 반영합니다.
        await fetchComments();
    } catch (err) {
        // 오류가 발생하면 화면과 콘솔 두 곳에 모두 출력합니다.
        console.error('댓글 삭제 중 오류 발생:', err);
        showError(`댓글 삭제 중 오류가 발생했습니다: ${err.message}`);
    }
}

// 댓글 목록 영역에서 발생하는 클릭을 하나의 리스너로 처리합니다.
// (댓글마다 버튼을 새로 그리기 때문에, 목록 전체에 이벤트를 걸어두고
//  클릭된 버튼이 무엇인지 구분하는 방식을 사용합니다 - 이벤트 위임)
commentListEl.addEventListener('click', (event) => {
    const li = event.target.closest('.comment-item');
    if (!li) {
        return;
    }

    const commentId = li.dataset.id;

    if (event.target.classList.contains('comment-edit-btn')) {
        handleEditClick(commentId);
    } else if (event.target.classList.contains('comment-cancel-btn')) {
        handleCancelClick();
    } else if (event.target.classList.contains('comment-save-btn')) {
        const textarea = li.querySelector('.comment-edit-textarea');
        handleSaveClick(commentId, textarea.value);
    } else if (event.target.classList.contains('comment-delete-btn')) {
        handleDeleteClick(commentId);
    }
});

// 이벤트 연결
commentFormEl.addEventListener('submit', handleCommentSubmit);

// 페이지가 열리자마자 댓글 목록을 불러옵니다.
fetchComments();
