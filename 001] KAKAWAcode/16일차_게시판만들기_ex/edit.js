// edit.js
// 게시글 수정 페이지 스크립트
// 1) 페이지가 열리면 기존 게시글 내용을 불러와 입력창에 채워 넣고,
// 2) 저장 버튼을 누르면 수정된 내용을 Supabase의 posts 테이블에 반영합니다.

import { supabase } from './supabase.js';

// 화면에 있는 요소들을 미리 찾아서 변수에 저장해 둡니다.
const errorMessageEl = document.getElementById('error-message');
const formEl = document.getElementById('edit-form');
const titleEl = document.getElementById('title');
const writerEl = document.getElementById('writer');
const contentEl = document.getElementById('content');
const cancelBtnEl = document.getElementById('cancel-btn');

// 현재 URL에서 게시글 번호(id)를 읽어옵니다.
// 예: edit.html?id=3 이면 postId는 "3"이 됩니다.
const params = new URLSearchParams(window.location.search);
const postId = params.get('id');

// 오류 메시지를 화면에 보여주는 함수
function showError(message) {
    errorMessageEl.textContent = message;
    errorMessageEl.hidden = false;
}

// 오류 메시지를 화면에서 숨기는 함수
function hideError() {
    errorMessageEl.textContent = '';
    errorMessageEl.hidden = true;
}

// 기존 게시글 데이터를 불러와서 입력창에 채워 넣는 함수
async function loadPost() {
    try {
        hideError();

        // id 값이 없으면 잘못된 접근이므로 더 진행하지 않습니다.
        if (!postId) {
            showError('잘못된 접근입니다. 게시글 번호가 없습니다.');
            return;
        }

        // posts 테이블에서 id가 일치하는 게시글 하나를 조회합니다.
        const { data: post, error } = await supabase
            .from('posts')
            .select('*')
            .eq('id', postId)
            .single();

        // 조회 중 오류가 발생하면 catch 블록으로 넘어가도록 던져줍니다.
        if (error) {
            throw error;
        }

        if (!post) {
            showError('게시글을 찾을 수 없습니다.');
            return;
        }

        // 불러온 데이터를 입력창에 채워 넣습니다.
        titleEl.value = post.title;
        writerEl.value = post.writer;
        contentEl.value = post.content;
    } catch (error) {
        console.error('게시글 조회 중 오류 발생:', error);
        showError(`게시글을 불러오는 중 오류가 발생했습니다: ${error.message}`);
    }
}

// 폼이 제출(submit)될 때 실행되는 함수 (저장 버튼 클릭 시)
async function handleSubmit(event) {
    // form의 기본 동작(새로고침)을 막습니다.
    event.preventDefault();

    hideError();

    // 입력값의 앞뒤 공백을 제거합니다.
    const title = titleEl.value.trim();
    const writer = writerEl.value.trim();
    const content = contentEl.value.trim();

    // 필수 입력값 검사: 하나라도 비어 있으면 저장하지 않습니다.
    if (!title || !writer || !content) {
        showError('제목, 작성자, 내용을 모두 입력해 주세요.');
        return;
    }

    try {
        // posts 테이블에서 id가 일치하는 게시글의 내용을 수정합니다.
        // updated_at은 수정 시각을 현재 시각으로 갱신합니다.
        const { error } = await supabase
            .from('posts')
            .update({
                title: title,
                writer: writer,
                content: content,
                updated_at: new Date().toISOString(),
            })
            .eq('id', postId);

        // 수정 중 오류가 발생하면 catch 블록으로 넘어가도록 던져줍니다.
        if (error) {
            throw error;
        }

        // 수정이 성공했을 때: 안내 메시지를 보여주고 목록 페이지로 이동합니다.
        alert('게시글이 수정되었습니다.');
        window.location.href = 'list.html';
    } catch (error) {
        console.error('게시글 수정 중 오류 발생:', error);
        showError(`게시글 수정 중 오류가 발생했습니다: ${error.message}`);
    }
}

// 취소 버튼 클릭 -> detail.html로 이동
function handleCancel() {
    window.location.href = `detail.html?id=${postId}`;
}

// 이벤트 연결
formEl.addEventListener('submit', handleSubmit);
cancelBtnEl.addEventListener('click', handleCancel);

// 페이지가 열리자마자 기존 게시글 데이터를 불러옵니다.
loadPost();
