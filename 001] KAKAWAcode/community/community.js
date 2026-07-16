import { supabase } from '../supabase.js';

const postListEl = document.getElementById('post-list');
const postCountEl = document.getElementById('post-count');
const errorMessageEl = document.getElementById('error-message');
const emptyMessageEl = document.getElementById('empty-message');
const paginationEl = document.getElementById('pagination');
const searchInputEl = document.getElementById('search-input');
const searchBtnEl = document.getElementById('search-btn');
const showAllBtnEl = document.getElementById('show-all-btn');

const PAGE_SIZE = 10;

let currentKeyword = '';
let currentPage = 1;

async function fetchPosts(keyword = '', page = 1) {
    try {
        hideError();

        currentKeyword = keyword;
        currentPage = page;

        const from = (page - 1) * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;

        let query = supabase
            .from('posts')
            .select('*', { count: 'exact' })
            .order('created_at', { ascending: false })
            .range(from, to);

        if (keyword.trim() !== '') {
            query = query.ilike('title', `%${keyword.trim()}%`);
        }

        const { data, error, count } = await query;

        if (error) {
            throw error;
        }

        renderPosts(data);
        renderPagination(count);
        postCountEl.textContent = count || 0;
    } catch (err) {
        showError(`게시글을 불러오는 중 오류가 발생했습니다: ${err.message}`);
        renderPosts([]);
        renderPagination(0);
    }
}

function renderPosts(posts) {
    postListEl.innerHTML = '';

    if (!posts || posts.length === 0) {
        emptyMessageEl.classList.remove('hidden');
        return;
    }

    emptyMessageEl.classList.add('hidden');

    posts.forEach((post) => {
        const a = document.createElement('a');
        a.href = `community-detail.html?id=${post.id}`;
        a.className = 'group block bg-surface border border-secondary/10 p-stack-md hover:border-secondary/40 transition-all';

        a.innerHTML = `
            <div class="flex justify-between items-start">
                <div class="space-y-1">
                    <h2 class="font-headline-md text-headline-md text-on-surface">${escapeHtml(post.title)}</h2>
                    <div class="flex gap-4 font-label-sm text-label-sm text-on-surface-variant">
                        <span>${escapeHtml(post.writer)}</span>
                        <span>${formatDate(post.created_at)}</span>
                        <span>조회 ${post.view_count}</span>
                    </div>
                </div>
                <span class="material-symbols-outlined text-outline-variant group-hover:text-primary transition-colors">chevron_right</span>
            </div>
        `;

        postListEl.appendChild(a);
    });
}

function renderPagination(totalCount) {
    paginationEl.innerHTML = '';

    const totalPages = Math.ceil((totalCount || 0) / PAGE_SIZE);

    if (totalPages <= 1) {
        return;
    }

    const baseBtnClass = 'w-10 h-10 flex items-center justify-center border border-outline-variant hover:bg-surface-container transition-colors';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = baseBtnClass + (currentPage === 1 ? ' opacity-40 cursor-not-allowed' : '');
    prevBtn.disabled = currentPage === 1;
    prevBtn.innerHTML = '<span class="material-symbols-outlined">chevron_left</span>';
    prevBtn.addEventListener('click', () => fetchPosts(currentKeyword, currentPage - 1));
    paginationEl.appendChild(prevBtn);

    for (let page = 1; page <= totalPages; page++) {
        const pageBtn = document.createElement('button');
        pageBtn.type = 'button';
        pageBtn.className = page === currentPage
            ? 'w-10 h-10 flex items-center justify-center bg-primary text-on-primary'
            : baseBtnClass + ' text-on-surface-variant';
        pageBtn.textContent = page;
        pageBtn.addEventListener('click', () => fetchPosts(currentKeyword, page));
        paginationEl.appendChild(pageBtn);
    }

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = baseBtnClass + (currentPage === totalPages ? ' opacity-40 cursor-not-allowed' : '');
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.innerHTML = '<span class="material-symbols-outlined">chevron_right</span>';
    nextBtn.addEventListener('click', () => fetchPosts(currentKeyword, currentPage + 1));
    paginationEl.appendChild(nextBtn);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}.${mm}.${dd}`;
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
}

function showError(message) {
    errorMessageEl.textContent = message;
    errorMessageEl.classList.remove('hidden');
}

function hideError() {
    errorMessageEl.classList.add('hidden');
    errorMessageEl.textContent = '';
}

searchBtnEl.addEventListener('click', () => {
    fetchPosts(searchInputEl.value, 1);
});

searchInputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        fetchPosts(searchInputEl.value, 1);
    }
});

showAllBtnEl.addEventListener('click', () => {
    searchInputEl.value = '';
    fetchPosts('', 1);
});

fetchPosts('', 1);
