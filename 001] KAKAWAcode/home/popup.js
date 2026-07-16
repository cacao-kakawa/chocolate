// 홈페이지 접속 시 뜨는 팝업 배너
// 배너 이미지: image/popup-banner.jpg (실제 이미지로 교체하세요)
// 클릭 시 이동할 링크는 아래 POPUP_LINK를 원하는 주소로 바꾸세요.
const POPUP_LINK = 'https://www.youtube.com/watch?v=hPPcK5XKEPY&t=7s';
const HIDE_KEY = 'kakawaHomePopupHideUntil';

const popupEl = document.getElementById('home-popup');
const linkEl = document.getElementById('home-popup-link');
const closeBtnEl = document.getElementById('home-popup-close');
const hideCheckboxEl = document.getElementById('home-popup-hide-today');

linkEl.href = POPUP_LINK;

function todayString() {
    return new Date().toISOString().slice(0, 10);
}

function shouldShowPopup() {
    return localStorage.getItem(HIDE_KEY) !== todayString();
}

function closePopup() {
    if (hideCheckboxEl.checked) {
        localStorage.setItem(HIDE_KEY, todayString());
    }
    popupEl.classList.add('hidden');
}

closeBtnEl.addEventListener('click', closePopup);

if (shouldShowPopup()) {
    popupEl.classList.remove('hidden');
}
