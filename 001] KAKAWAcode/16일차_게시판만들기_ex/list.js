import { supabase } from './supabase.js';

const postListEl = document.getElementById('post-list');
const errorMessageEl = document.getElementById('error-message');
const emptyMessageEl = document.getElementById('empty-message');
const paginationEl = document.getElementById('pagination');
const searchInputEl = document.getElementById('search-input');
const searchBtnEl = document.getElementById('search-btn');
const showAllBtnEl = document.getElementById('show-all-btn');
const writeBtnEl = document.getElementById('write-btn');

// 한 페이지에 보여줄 게시글 수
const PAGE_SIZE = 10;

// 현재 검색어/페이지 상태 (페이지네이션 버튼 클릭 시 재사용)
let currentKeyword = '';
let currentPage = 1;

// 게시글 목록 조회 (제목 검색 + 최신순 정렬 + 페이지네이션)
async function fetchPosts(keyword = '', page = 1) {
    try {
        hideError();

        currentKeyword = keyword;
        currentPage = page;

        // range(from, to)로 조회할 구간을 지정 (0부터 시작하는 인덱스)
        const from = (page - 1) * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;

        // count: 'exact' 옵션을 주면 조건에 맞는 전체 행 개수를 함께 받아올 수 있습니다.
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
    } catch (err) {
        showError(`게시글을 불러오는 중 오류가 발생했습니다: ${err.message}`);
        renderPosts([]);
        renderPagination(0);
    }
}

// 게시글 목록을 테이블에 렌더링
function renderPosts(posts) {
    postListEl.innerHTML = '';

    if (!posts || posts.length === 0) {
        emptyMessageEl.hidden = false;
        return;
    }

    emptyMessageEl.hidden = true;

    posts.forEach((post) => {
        const tr = document.createElement('tr');

        tr.innerHTML = `
            <td class="col-id">${post.id}</td>
            <td class="title-cell">
                <a href="detail.html?id=${post.id}" class="title-link">${escapeHtml(post.title)}</a>
            </td>
            <td class="col-writer">${escapeHtml(post.writer)}</td>
            <td class="col-date">${formatDate(post.created_at)}</td>
            <td class="col-view">${post.view_count}</td>
        `;

        postListEl.appendChild(tr);
    });
}

// 페이지네이션 버튼(이전 / 페이지 번호 / 다음) 렌더링
function renderPagination(totalCount) {
    paginationEl.innerHTML = '';

    const totalPages = Math.ceil((totalCount || 0) / PAGE_SIZE);

    // 페이지가 1개 이하면 페이지네이션을 표시하지 않음
    if (totalPages <= 1) {
        return;
    }

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'btn page-btn';
    prevBtn.textContent = '이전';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => fetchPosts(currentKeyword, currentPage - 1));
    paginationEl.appendChild(prevBtn);

    for (let page = 1; page <= totalPages; page++) {
        const pageBtn = document.createElement('button');
        pageBtn.type = 'button';
        pageBtn.className = 'btn page-btn' + (page === currentPage ? ' active' : '');
        pageBtn.textContent = page;
        pageBtn.addEventListener('click', () => fetchPosts(currentKeyword, page));
        paginationEl.appendChild(pageBtn);
    }

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn page-btn';
    nextBtn.textContent = '다음';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => fetchPosts(currentKeyword, currentPage + 1));
    paginationEl.appendChild(nextBtn);
}

// 날짜 포맷 (YYYY-MM-DD HH:mm)
function formatDate(dateString) {
    const date = new Date(dateString);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const mi = String(date.getMinutes()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}

// XSS 방지를 위한 간단한 이스케이프 처리
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
}

function showError(message) {
    errorMessageEl.textContent = message;
    errorMessageEl.hidden = false;
}

function hideError() {
    errorMessageEl.hidden = true;
    errorMessageEl.textContent = '';
}

// 검색 버튼 클릭 (검색은 항상 1페이지부터 다시 조회)
searchBtnEl.addEventListener('click', () => {
    fetchPosts(searchInputEl.value, 1);
});

// 검색창 Enter 키 입력
searchInputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        fetchPosts(searchInputEl.value, 1);
    }
});

// 전체보기 버튼 클릭 (검색어 초기화 후 1페이지부터 전체 목록 조회)
showAllBtnEl.addEventListener('click', () => {
    searchInputEl.value = '';
    fetchPosts('', 1);
});

// 글쓰기 버튼 클릭
writeBtnEl.addEventListener('click', () => {
    window.location.href = 'write.html';
});

// 초기 목록 로드 (1페이지)
fetchPosts('', 1);
