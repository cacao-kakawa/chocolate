// 모바일 햄버거 메뉴 토글 (모든 페이지 공통)
const mobileMenuBtnEl = document.getElementById('mobile-menu-btn');
const mobileMenuEl = document.getElementById('mobile-menu');

if (mobileMenuBtnEl && mobileMenuEl) {
    mobileMenuBtnEl.addEventListener('click', () => {
        const isOpen = !mobileMenuEl.classList.contains('hidden');
        mobileMenuEl.classList.toggle('hidden');
        mobileMenuBtnEl.textContent = isOpen ? 'menu' : 'close';
    });
}
