import { supabase } from '../supabase.js';

const errorMessageEl = document.getElementById('error-message');
const detailViewEl = document.getElementById('detail-view');
const titleEl = document.getElementById('detail-title');
const writerEl = document.getElementById('detail-writer');
const dateEl = document.getElementById('detail-date');
const viewCountEl = document.getElementById('detail-view-count');
const contentEl = document.getElementById('detail-content');
const editBtnEl = document.getElementById('edit-btn');
const deleteBtnEl = document.getElementById('delete-btn');

const commentFormEl = document.getElementById('comment-form');
const commentWriterEl = document.getElementById('comment-writer');
const commentContentEl = document.getElementById('comment-content');
const commentErrorEl = document.getElementById('comment-error');
const commentListEl = document.getElementById('comment-list');
const commentEmptyEl = document.getElementById('comment-empty');

const params = new URLSearchParams(window.location.search);
const postId = params.get('id');

let editingCommentId = null;
let commentsCache = [];

function showError(message) {
    errorMessageEl.textContent = message;
    errorMessageEl.classList.remove('hidden');
    detailViewEl.classList.add('hidden');
}

function hideError() {
    errorMessageEl.textContent = '';
    errorMessageEl.classList.add('hidden');
}

function showCommentError(message) {
    commentErrorEl.textContent = message;
    commentErrorEl.classList.remove('hidden');
}

function hideCommentError() {
    commentErrorEl.textContent = '';
    commentErrorEl.classList.add('hidden');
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

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
}

function renderPost(post) {
    titleEl.textContent = post.title;
    writerEl.textContent = `작성자: ${post.writer}`;
    dateEl.textContent = `등록일: ${formatDate(post.created_at)}`;
    viewCountEl.textContent = `조회수: ${post.view_count}`;
    contentEl.textContent = post.content;
}

async function fetchPost() {
    try {
        hideError();

        if (!postId) {
            showError('잘못된 접근입니다. 게시글 번호가 없습니다.');
            return;
        }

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

        const increasedViewCount = post.view_count + 1;

        const { error: updateError } = await supabase
            .from('posts')
            .update({ view_count: increasedViewCount })
            .eq('id', postId);

        if (updateError) {
            throw updateError;
        }

        post.view_count = increasedViewCount;
        renderPost(post);
    } catch (err) {
        showError(`게시글을 불러오는 중 오류가 발생했습니다: ${err.message}`);
    }
}

async function handleDelete() {
    const confirmed = confirm('정말 삭제하시겠습니까?');
    if (!confirmed) {
        return;
    }

    try {
        const { error } = await supabase
            .from('posts')
            .delete()
            .eq('id', postId);

        if (error) {
            throw error;
        }

        alert('게시글이 삭제되었습니다.');
        window.location.href = 'community.html';
    } catch (err) {
        showError(`게시글 삭제 중 오류가 발생했습니다: ${err.message}`);
    }
}

function handleEdit() {
    window.location.href = `community-write.html?id=${postId}`;
}

editBtnEl.addEventListener('click', handleEdit);
deleteBtnEl.addEventListener('click', handleDelete);

// ---- 댓글 ----

function renderComments(comments) {
    commentListEl.innerHTML = '';

    if (!comments || comments.length === 0) {
        commentEmptyEl.classList.remove('hidden');
        return;
    }

    commentEmptyEl.classList.add('hidden');

    comments.forEach((comment) => {
        const li = document.createElement('li');
        li.className = 'bg-surface border border-secondary/10 p-stack-md';
        li.dataset.id = comment.id;

        const isEditing = String(comment.id) === String(editingCommentId);

        if (isEditing) {
            li.innerHTML = `
                <div class="flex items-center gap-3 mb-2">
                    <span class="font-label-lg text-label-lg text-primary">${escapeHtml(comment.writer)}</span>
                    <span class="font-label-sm text-label-sm text-on-surface-variant">${formatDate(comment.created_at)}</span>
                </div>
                <textarea class="comment-edit-textarea w-full bg-transparent border-0 border-b-2 border-outline-variant focus:ring-0 focus:border-secondary py-2 resize-none" rows="3">${escapeHtml(comment.content)}</textarea>
                <div class="flex justify-end gap-4 mt-2">
                    <button type="button" class="comment-save-btn font-label-sm text-label-sm text-primary hover:underline">저장</button>
                    <button type="button" class="comment-cancel-btn font-label-sm text-label-sm text-on-surface-variant hover:underline">취소</button>
                </div>
            `;
        } else {
            li.innerHTML = `
                <div class="flex items-center gap-3 mb-2">
                    <span class="font-label-lg text-label-lg text-primary">${escapeHtml(comment.writer)}</span>
                    <span class="font-label-sm text-label-sm text-on-surface-variant">${formatDate(comment.created_at)}</span>
                </div>
                <p class="font-body-md text-body-md text-on-surface whitespace-pre-wrap">${escapeHtml(comment.content)}</p>
                <div class="flex justify-end gap-4 mt-2">
                    <button type="button" class="comment-edit-btn font-label-sm text-label-sm text-on-surface-variant hover:text-primary">수정</button>
                    <button type="button" class="comment-delete-btn font-label-sm text-label-sm text-error hover:underline">삭제</button>
                </div>
            `;
        }

        commentListEl.appendChild(li);
    });
}

async function fetchComments() {
    try {
        hideCommentError();

        const { data, error } = await supabase
            .from('comments')
            .select('*')
            .eq('post_id', postId)
            .order('created_at', { ascending: true });

        if (error) {
            throw error;
        }

        commentsCache = data || [];
        renderComments(commentsCache);
    } catch (err) {
        showCommentError(`댓글을 불러오는 중 오류가 발생했습니다: ${err.message}`);
    }
}

async function handleCommentSubmit(event) {
    event.preventDefault();
    hideCommentError();

    const writer = commentWriterEl.value.trim();
    const content = commentContentEl.value.trim();

    if (!writer || !content) {
        showCommentError('이름과 댓글 내용을 모두 입력해 주세요.');
        return;
    }

    try {
        const { error } = await supabase
            .from('comments')
            .insert([{ post_id: postId, writer, content }]);

        if (error) {
            throw error;
        }

        commentWriterEl.value = '';
        commentContentEl.value = '';
        await fetchComments();
    } catch (err) {
        showCommentError(`댓글 등록 중 오류가 발생했습니다: ${err.message}`);
    }
}

async function handleEditClick(commentId) {
    editingCommentId = commentId;
    renderComments(commentsCache);
}

function handleCancelClick() {
    editingCommentId = null;
    renderComments(commentsCache);
}

async function handleSaveClick(commentId, newContent) {
    const content = newContent.trim();

    if (!content) {
        showCommentError('댓글 내용을 입력해 주세요.');
        return;
    }

    try {
        hideCommentError();

        const { error } = await supabase
            .from('comments')
            .update({ content, updated_at: new Date().toISOString() })
            .eq('id', commentId);

        if (error) {
            throw error;
        }

        editingCommentId = null;
        await fetchComments();
    } catch (err) {
        showCommentError(`댓글 수정 중 오류가 발생했습니다: ${err.message}`);
    }
}

async function handleDeleteClick(commentId) {
    const confirmed = confirm('댓글을 삭제하시겠습니까?');
    if (!confirmed) {
        return;
    }

    try {
        hideCommentError();

        const { error } = await supabase
            .from('comments')
            .delete()
            .eq('id', commentId);

        if (error) {
            throw error;
        }

        await fetchComments();
    } catch (err) {
        showCommentError(`댓글 삭제 중 오류가 발생했습니다: ${err.message}`);
    }
}

commentListEl.addEventListener('click', (event) => {
    const li = event.target.closest('li');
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

commentFormEl.addEventListener('submit', handleCommentSubmit);

fetchPost();
fetchComments();
