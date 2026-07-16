// 배경음악 플레이리스트 (유일한 원본 데이터)
// 새 곡을 추가하려면 home/audio/에 파일을 넣고 아래 배열에 { src, title }를 추가하세요.
const TRACKS = [
    { src: '../audio/악상1피아노.m4a', title: '악상1피아노' },
    { src: '../audio/작곡2.m4a', title: '작곡2' },
    { src: '../audio/축구경기_20260501.mp3', title: '축구경기' }
];

const audioEl = document.getElementById('bgm-player');
const trackTitleEl = document.getElementById('bgm-track-title');
const statusEl = document.getElementById('bgm-status');
const toggleBtns = document.querySelectorAll('.bgm-toggle-btn');
const prevBtnEl = document.getElementById('bgm-prev-btn');
const nextBtnEl = document.getElementById('bgm-next-btn');

let currentIndex = 0;

function loadTrack(index, autoplay) {
    currentIndex = (index + TRACKS.length) % TRACKS.length;
    const track = TRACKS[currentIndex];
    audioEl.src = track.src;
    trackTitleEl.textContent = track.title;

    if (autoplay) {
        audioEl.play();
    }
}

function updatePlayState() {
    const iconName = audioEl.paused ? 'play_arrow' : 'pause';
    toggleBtns.forEach((btn) => {
        btn.textContent = iconName;
    });
    statusEl.textContent = audioEl.paused ? '' : '재생 중...';
}

function togglePlay() {
    if (!audioEl.src) {
        loadTrack(currentIndex, true);
        return;
    }

    if (audioEl.paused) {
        audioEl.play();
    } else {
        audioEl.pause();
    }
}

toggleBtns.forEach((btn) => btn.addEventListener('click', togglePlay));
prevBtnEl.addEventListener('click', () => loadTrack(currentIndex - 1, true));
nextBtnEl.addEventListener('click', () => loadTrack(currentIndex + 1, true));

audioEl.addEventListener('play', updatePlayState);
audioEl.addEventListener('pause', updatePlayState);
audioEl.addEventListener('ended', () => loadTrack(currentIndex + 1, true));

loadTrack(0, false);
