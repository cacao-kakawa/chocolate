import { supabase } from '../supabase.js';

const modalEl = document.getElementById('report-modal');
const backdropEl = document.getElementById('report-modal-backdrop');
const closeBtnEl = document.getElementById('report-modal-close');
const formEl = document.getElementById('report-form');
const shopNameEl = document.getElementById('report-shop-name');
const messageEl = document.getElementById('report-message');
const contactEl = document.getElementById('report-contact');
const errorEl = document.getElementById('report-error');

function showError(message) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
}

function hideError() {
    errorEl.textContent = '';
    errorEl.classList.add('hidden');
}

function openModal(shopName) {
    shopNameEl.value = shopName;
    messageEl.value = '';
    contactEl.value = '';
    hideError();
    modalEl.classList.remove('hidden');
}

function closeModal() {
    modalEl.classList.add('hidden');
}

// 목록이 다시 그려질 때마다 버튼이 새로 생기므로, 고정된 문서에 이벤트를 위임합니다.
document.addEventListener('click', (event) => {
    const btn = event.target.closest('.report-btn');
    if (!btn) {
        return;
    }
    event.stopPropagation();
    openModal(btn.dataset.reportName);
});

closeBtnEl.addEventListener('click', closeModal);
backdropEl.addEventListener('click', closeModal);

formEl.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideError();

    const message = messageEl.value.trim();
    if (!message) {
        showError('제보 내용을 입력해 주세요.');
        return;
    }

    try {
        const { error } = await supabase
            .from('shop_reports')
            .insert([{
                shop_name: shopNameEl.value,
                message,
                contact: contactEl.value.trim() || null,
            }]);

        if (error) {
            throw error;
        }

        alert('제보해 주셔서 감사합니다!');
        closeModal();
    } catch (err) {
        showError(`제보 중 오류가 발생했습니다: ${err.message}`);
    }
});
