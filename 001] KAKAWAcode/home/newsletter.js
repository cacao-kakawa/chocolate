import { supabase } from '../supabase.js';

const formEl = document.getElementById('newsletter-form');
const emailEl = document.getElementById('newsletter-email');
const submitBtnEl = document.getElementById('newsletter-submit');
const messageEl = document.getElementById('newsletter-message');

function showMessage(text, isError) {
    messageEl.textContent = text;
    messageEl.classList.remove('hidden', 'text-error', 'text-secondary');
    messageEl.classList.add(isError ? 'text-error' : 'text-secondary');
}

async function handleSubmit(event) {
    event.preventDefault();

    const email = emailEl.value.trim();

    if (!email) {
        showMessage('이메일 주소를 입력해 주세요.', true);
        return;
    }

    submitBtnEl.disabled = true;

    try {
        const { error } = await supabase
            .from('subscribers')
            .insert([{ email }]);

        if (error) {
            if (error.code === '23505') {
                showMessage('이미 구독 중인 이메일입니다.', true);
            } else {
                throw error;
            }
        } else {
            showMessage('구독해 주셔서 감사합니다!', false);
            formEl.reset();
        }
    } catch (err) {
        showMessage(`구독 신청 중 오류가 발생했습니다: ${err.message}`, true);
    } finally {
        submitBtnEl.disabled = false;
    }
}

formEl.addEventListener('submit', handleSubmit);
