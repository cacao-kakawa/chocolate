// KAKAWA 영상 목록 (유일한 원본 데이터)
// 새 영상을 추가하려면 배열 맨 앞에 { videoId, title, description } 객체를 추가하세요.
// 배열의 첫 번째 항목이 home.html 히어로에 자동으로 노출되고,
// 전체 배열은 videos.html 아카이브 목록에 그대로 노출됩니다.
const VIDEOS = [
    {
        videoId: 'hPPcK5XKEPY',
        title: '빈투바초콜릿 전문점 "피.초코" / Bean to Bar chocolate shop "P.Chokko" in Korea',
        description: '한국의 빈투바 초콜릿 전문점 "피.초코"를 찾아가 그들의 초콜릿 철학을 들어봤습니다.'
    },
    {
        videoId: 'pMxr0WV595U',
        title: '카카오의 기원: 에콰도르 고산지대 빈투바 여정',
        description: '우리는 이번 호에서 에콰도르의 가장 깊숙한 곳으로 여행을 떠났습니다. 나시오날 카카오 빈이 어떻게 현대 초콜릿 예술의 정점으로 변모하는지 그 여정을 고스란히 담았습니다.'
    }
];

// 홈페이지 히어로: 최신(첫 번째) 영상 하나만 노출
const heroEmbedEl = document.getElementById('hero-video-embed');
if (heroEmbedEl) {
    const [latest] = VIDEOS;
    heroEmbedEl.dataset.ytEmbed = latest.videoId;
    document.getElementById('hero-video-title').textContent = latest.title;
    document.getElementById('hero-video-description').textContent = latest.description;
}

// 아카이브 페이지: 전체 영상 목록 노출
const videoListEl = document.getElementById('video-list');
if (videoListEl) {
    videoListEl.innerHTML = VIDEOS.map((video) => `
        <div class="flex flex-col gap-4">
            <div class="relative overflow-hidden border border-secondary/20 aspect-[16/9] yt-embed-wrap">
                <div data-yt-embed="${video.videoId}"></div>
            </div>
            <div>
                <h2 class="font-headline-md text-headline-md text-primary leading-tight mb-2">${video.title}</h2>
                <p class="font-body-md text-body-md text-on-surface-variant">${video.description}</p>
            </div>
        </div>
    `).join('');
}
