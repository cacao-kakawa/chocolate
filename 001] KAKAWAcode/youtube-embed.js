// 자막 자동 노출을 막은 유튜브 임베드 공통 스크립트
//
// 사용법:
// <div class="yt-embed-wrap aspect-[16/9]"> (크기를 정할 래퍼, 원하는 사이즈 클래스 자유롭게 추가)
//   <div data-yt-embed="영상ID"></div>
// </div>
// <script src="youtube-embed.js"></script> (페이지에 한 번만 포함)

(function () {
    function injectStyle() {
        if (document.getElementById('yt-embed-style')) {
            return;
        }
        const style = document.createElement('style');
        style.id = 'yt-embed-style';
        style.textContent = `
            .yt-embed-wrap { position: relative; overflow: hidden; }
            .yt-embed-wrap iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
        `;
        document.head.appendChild(style);
    }

    function initPlayers() {
        document.querySelectorAll('[data-yt-embed]').forEach((el) => {
            const videoId = el.dataset.ytEmbed;
            if (!videoId || el.dataset.ytInitialized) {
                return;
            }
            el.dataset.ytInitialized = 'true';

            new YT.Player(el, {
                videoId: videoId,
                playerVars: {
                    cc_load_policy: 0,
                    hl: 'ko'
                },
                events: {
                    onReady: function (event) {
                        event.target.unloadModule('captions');
                    }
                }
            });
        });
    }

    const existingReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
        if (typeof existingReady === 'function') {
            existingReady();
        }
        initPlayers();
    };

    injectStyle();

    if (window.YT && window.YT.Player) {
        initPlayers();
    } else if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
    }
})();
