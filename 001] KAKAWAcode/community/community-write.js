import { supabase } from '../supabase.js';

const pageTitleEl = document.getElementById('page-title');
const formEl = document.getElementById('post-form');
const titleEl = document.getElementById('title');
const writerEl = document.getElementById('writer');
const contentEl = document.getElementById('content');
const errorMessageEl = document.getElementById('error-message');
const cancelBtnEl = document.getElementById('cancel-btn');

const params = new URLSearchParams(window.location.search);
const postId = params.get('id');
const isEditMode = Boolean(postId);

function showError(message) {
    errorMessageEl.textContent = message;
    errorMessageEl.classList.remove('hidden');
}

function hideError() {
    errorMessageEl.textContent = '';
    errorMessageEl.classList.add('hidden');
}

async function loadPost() {
    try {
        hideError();

        const { data: post, error } = await supabase
            .from('posts')
            .select('*')
            .eq('id', postId)
            .single();

        if (error) {
            throw error;
        }

        if (!post) {
            showError('게시글을 찾을 수 없습니다.');
            return;
        }

        titleEl.value = post.title;
        writerEl.value = post.writer;
        contentEl.value = post.content;
    } catch (err) {
        showError(`게시글을 불러오는 중 오류가 발생했습니다: ${err.message}`);
    }
}

async function handleSubmit(event) {
    event.preventDefault();
    hideError();

    const title = titleEl.value.trim();
    const writer = writerEl.value.trim();
    const content = contentEl.value.trim();

    if (!title || !writer || !content) {
        showError('제목, 작성자, 내용을 모두 입력해 주세요.');
        return;
    }

    try {
        if (isEditMode) {
            const { error } = await supabase
                .from('posts')
                .update({ title, writer, content, updated_at: new Date().toISOString() })
                .eq('id', postId);

            if (error) {
                throw error;
            }

            window.location.href = `community-detail.html?id=${postId}`;
        } else {
            const { data, error } = await supabase
                .from('posts')
                .insert([{ title, writer, content }])
                .select()
                .single();

            if (error) {
                throw error;
            }

            window.location.href = `community-detail.html?id=${data.id}`;
        }
    } catch (err) {
        showError(`저장 중 오류가 발생했습니다: ${err.message}`);
    }
}

function handleCancel() {
    if (isEditMode) {
        window.location.href = `community-detail.html?id=${postId}`;
    } else {
        window.location.href = 'community.html';
    }
}

formEl.addEventListener('submit', handleSubmit);
cancelBtnEl.addEventListener('click', handleCancel);

if (isEditMode) {
    pageTitleEl.textContent = '질문 수정';
    loadPost();
}
