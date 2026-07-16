import { supabase } from './supabase.js';

const errorMessageEl = document.getElementById('error-message');
const detailViewEl = document.getElementById('detail-view');
const titleEl = document.getElementById('detail-title');
const writerEl = document.getElementById('detail-writer');
const dateEl = document.getElementById('detail-date');
const viewCountEl = document.getElementById('detail-view-count');
const contentEl = document.getElementById('detail-content');
const editBtnEl = document.getElementById('edit-btn');
const deleteBtnEl = document.getElementById('delete-btn');
const listBtnEl = document.getElementById('list-btn');

// URL 쿼리스트링에서 id 값을 읽어옴 (예: detail.html?id=3)
const params = new URLSearchParams(window.location.search);
const postId = params.get('id');

function showError(message) {
    errorMessageEl.textContent = message;
    errorMessageEl.hidden = false;
    detailViewEl.hidden = true;
}

function hideError() {
    errorMessageEl.textContent = '';
    errorMessageEl.hidden = true;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const mi = String(date.getMinutes()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}

function renderPost(post) {
    titleEl.textContent = post.title;
    writerEl.textContent = `작성자: ${post.writer}`;
    dateEl.textContent = `등록일: ${formatDate(post.created_at)}`;
    viewCountEl.textContent = `조회수: ${post.view_count}`;
    contentEl.textContent = post.content;
}

// 게시글 상세 조회 + 조회수 1 증가
async function fetchPost() {
    try {
        hideError();

        if (!postId) {
            showError('잘못된 접근입니다. 게시글 번호가 없습니다.');
            return;
        }

        // 1) id에 해당하는 게시글을 조회
        const { data: post, error: selectError } = await supabase
            .from('posts')
            .select('*')
            .eq('id', postId)
            .single();

        if (selectError) {
            throw selectError;
        }

        if (!post) {
            showError('게시글을 찾을 수 없습니다.');
            return;
        }

        // 2) 조회수를 1 증가시켜서 업데이트
        const increasedViewCount = post.view_count + 1;

        const { error: updateError } = await supabase
            .from('posts')
            .update({ view_count: increasedViewCount })
            .eq('id', postId);

        if (updateError) {
            throw updateError;
        }

        // 3) 증가된 조회수를 반영해 화면에 출력
        post.view_count = increasedViewCount;
        renderPost(post);
    } catch (err) {
        console.error('게시글 조회 중 오류 발생:', err);
        showError(`게시글을 불러오는 중 오류가 발생했습니다: ${err.message}`);
    }
}

// 삭제 버튼 클릭 시 실행되는 함수
// async 함수로 만들어야 내부에서 await(비동기 대기)를 사용할 수 있습니다.
async function handleDelete() {
    // 1) confirm()으로 삭제 여부를 먼저 확인합니다.
    //    사용자가 "확인"을 누르면 true, "취소"를 누르면 false가 반환됩니다.
    const confirmed = confirm('정말 삭제하시겠습니까?');

    // 취소를 눌렀다면 더 진행하지 않고 함수를 종료합니다.
    if (!confirmed) {
        return;
    }

    try {
        // 2) posts 테이블에서 id가 일치하는 게시글을 삭제합니다.
        //    delete()는 삭제 명령을 만들고, eq('id', postId)는
        //    "id 컬럼 값이 postId와 같은 행만" 삭제하도록 조건을 지정합니다.
        const { error } = await supabase
            .from('posts')
            .delete()
            .eq('id', postId);

        // 삭제 중 오류가 발생했다면 catch 블록으로 넘어가도록 던져줍니다.
        if (error) {
            throw error;
        }

        // 3) 삭제가 성공했을 때: 안내 메시지를 보여주고 목록 페이지로 이동합니다.
        alert('게시글이 삭제되었습니다.');
        window.location.href = 'list.html';
    } catch (err) {
        // 오류가 발생하면 화면과 콘솔 두 곳에 모두 출력합니다.
        console.error('게시글 삭제 중 오류 발생:', err);
        showError(`게시글 삭제 중 오류가 발생했습니다: ${err.message}`);
    }
}

// 수정 버튼 클릭 -> edit.html로 이동 (id 값 전달)
function handleEdit() {
    window.location.href = `edit.html?id=${postId}`;
}

// 목록 버튼 클릭 -> list.html로 이동
function handleList() {
    window.location.href = 'list.html';
}

editBtnEl.addEventListener('click', handleEdit);
deleteBtnEl.addEventListener('click', handleDelete);
listBtnEl.addEventListener('click', handleList);

fetchPost();
