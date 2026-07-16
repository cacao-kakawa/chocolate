// write.js
// 게시글 등록(Insert) 페이지 스크립트
// 저장 버튼을 누르면 입력값을 검사한 뒤 Supabase의 posts 테이블에 저장합니다.

import { supabase } from './supabase.js';

// 화면에 있는 요소들을 미리 찾아서 변수에 저장해 둡니다.
const formEl = document.getElementById('write-form');
const titleEl = document.getElementById('title');
const writerEl = document.getElementById('writer');
const contentEl = document.getElementById('content');
const errorMessageEl = document.getElementById('error-message');
const listBtnEl = document.getElementById('list-btn');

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

// 폼이 제출(submit)될 때 실행되는 함수
// async 함수로 만들어야 내부에서 await(비동기 대기)를 사용할 수 있습니다.
async function handleSubmit(event) {
    // form의 기본 동작(새로고침)을 막습니다.
    event.preventDefault();

    // 이전에 떠 있던 오류 메시지를 지웁니다.
    hideError();

    // 입력값의 앞뒤 공백을 제거합니다.
    const title = titleEl.value.trim();
    const writer = writerEl.value.trim();
    const content = contentEl.value.trim();

    // 필수 입력값 검사: 하나라도 비어 있으면 등록하지 않습니다.
    if (!title || !writer || !content) {
        showError('제목, 작성자, 내용을 모두 입력해 주세요.');
        return;
    }

    try {
        // supabase의 posts 테이블에 새로운 행(row)을 추가합니다.
        // insert()는 배열 형태로 데이터를 전달합니다.
        const { error } = await supabase
            .from('posts')
            .insert([
                {
                    title: title,
                    writer: writer,
                    content: content,
                },
            ]);

        // 저장 중 오류가 발생했다면 catch 블록으로 넘어가도록 던져줍니다.
        if (error) {
            throw error;
        }

        // 저장이 성공했을 때: 안내 메시지를 보여주고 목록 페이지로 이동합니다.
        alert('게시글이 등록되었습니다.');
        window.location.href = 'list.html';
    } catch (error) {
        // 오류가 발생하면 화면과 콘솔 두 곳에 모두 출력합니다.
        console.error('게시글 등록 중 오류 발생:', error);
        showError(`게시글 등록 중 오류가 발생했습니다: ${error.message}`);
    }
}

// 목록 버튼을 누르면 list.html(게시판 목록)로 이동합니다.
function handleListClick() {
    window.location.href = 'list.html';
}

// 이벤트 연결
// - form 제출(저장 버튼 클릭 시 자동으로 submit 이벤트 발생) → handleSubmit 실행
// - 초기화 버튼은 type="reset"이라 브라우저가 자동으로 입력값을 비워줍니다.
// - 목록 버튼 클릭 → handleListClick 실행
formEl.addEventListener('submit', handleSubmit);
listBtnEl.addEventListener('click', handleListClick);
