// Shop/Class map + search, powered by shops.json (built from 초콜릿전문점정보.xlsx via build_shops_json.py)

let map;
let clusterGroup;
let allShops = [];
let markers = new Map(); // shop.name -> L.marker
let activeTag = 'all';
let activeRegion = 'all';
let searchQuery = '';

function initMap() {
    map = L.map('map', { zoomControl: true }).setView([37.5665, 126.9780], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);

    clusterGroup = L.markerClusterGroup({
        iconCreateFunction: makeClusterIcon,
        maxClusterRadius: 50
    });
    map.addLayer(clusterGroup);
}

function makeIcon(selected) {
    return L.divIcon({
        className: '',
        html: `<div class="shop-marker${selected ? ' selected' : ''}"></div>`,
        iconSize: selected ? [24, 24] : [18, 18]
    });
}

function makeClusterIcon(cluster) {
    const count = cluster.getChildCount();
    const size = count < 10 ? 32 : count < 50 ? 40 : 48;
    return L.divIcon({
        className: '',
        html: `<div class="shop-cluster" style="width:${size}px;height:${size}px;font-size:${size < 40 ? 13 : 15}px;">${count}</div>`,
        iconSize: [size, size]
    });
}

function addMarkers(shops) {
    clusterGroup.clearLayers();
    markers.clear();

    shops.forEach(shop => {
        if (shop.lat == null || shop.lng == null) return;
        const marker = L.marker([shop.lat, shop.lng], { icon: makeIcon(false) });
        marker.bindPopup(popupHtml(shop));
        marker.on('click', () => selectShop(shop));
        clusterGroup.addLayer(marker);
        markers.set(shop.name, marker);
    });
}

function popupHtml(shop) {
    const tags = shop.categories.map(t => `<span class="shop-card-tag">${t}</span>`).join('');
    return `
        <div style="font-family: 'Work Sans', sans-serif; min-width: 180px;">
            <div style="font-weight: 700; color: #25160e; margin-bottom: 4px;">${shop.name}</div>
            <div style="font-size: 12px; color: #4f4540; margin-bottom: 6px;">${shop.address}</div>
            <div>${tags}</div>
        </div>
    `;
}

function selectShop(shop) {
    markers.forEach((marker, name) => {
        marker.setIcon(makeIcon(name === shop.name));
    });
    if (shop.lat != null && shop.lng != null) {
        const marker = markers.get(shop.name);
        if (marker) {
            clusterGroup.zoomToShowLayer(marker, () => marker.openPopup());
        } else {
            map.setView([shop.lat, shop.lng], 15, { animate: true });
        }
    }
}

function filteredShops() {
    return allShops.filter(shop => {
        const matchesRegion = activeRegion === 'all' || shop.region === activeRegion;
        const matchesTag = activeTag === 'all' || shop.categories.includes(activeTag);
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch = !q || shop.name.toLowerCase().includes(q) || shop.address.toLowerCase().includes(q);
        return matchesRegion && matchesTag && matchesSearch;
    });
}

function fitMapToFilteredShops() {
    const points = filteredShops()
        .filter(shop => shop.lat != null && shop.lng != null)
        .map(shop => [shop.lat, shop.lng]);

    if (points.length === 0) {
        return;
    }

    if (points.length === 1) {
        map.setView(points[0], 14, { animate: true });
    } else {
        map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 15 });
    }
}

function instagramUrl(handle) {
    return `https://www.instagram.com/${handle.replace(/^@/, '')}`;
}

function renderList() {
    const shops = filteredShops();
    const listEl = document.getElementById('shop-list');
    const countEl = document.getElementById('result-count');
    countEl.textContent = shops.length;

    if (shops.length === 0) {
        listEl.innerHTML = '<div class="empty-state font-body-md">검색 결과가 없습니다.</div>';
    } else {
        listEl.innerHTML = shops.map(shop => `
            <div class="bg-surface border border-outline-variant/30 p-6 hover:border-secondary/50 transition-colors cursor-pointer group" data-name="${shop.name}">
                <div class="flex items-start justify-between gap-2 mb-1">
                    <h2 class="font-headline-md text-headline-md text-primary">${shop.name}</h2>
                    <div class="flex items-center gap-2 shrink-0 pt-1">
                        ${shop.website ? `<a href="${shop.website}" target="_blank" rel="noopener noreferrer" title="웹사이트" class="shop-link-icon text-secondary hover:text-primary transition-colors"><span class="material-symbols-outlined text-lg">home</span></a>` : ''}
                        ${shop.instagram ? `<a href="${instagramUrl(shop.instagram)}" target="_blank" rel="noopener noreferrer" title="인스타그램" class="shop-link-icon text-secondary hover:text-primary transition-colors"><span class="material-symbols-outlined text-lg">photo_camera</span></a>` : ''}
                    </div>
                </div>
                <p class="font-body-md text-on-surface-variant mb-2">${shop.address}${shop.lat == null ? ' <span class="text-label-sm">(지도 표시 준비중)</span>' : ''}</p>
                <div class="mb-2">${shop.categories.map(t => `<span class="shop-card-tag">${t}</span>`).join('')}</div>
                <div class="flex gap-4 text-label-sm text-on-surface-variant mb-2">
                    ${shop.phone ? `<span class="flex items-center gap-1"><span class="material-symbols-outlined text-sm">call</span>${shop.phone}</span>` : ''}
                    ${shop.instagram ? `<span class="flex items-center gap-1"><span class="material-symbols-outlined text-sm">photo_camera</span>${shop.instagram}</span>` : ''}
                </div>
                <button type="button" class="report-btn font-label-sm text-label-sm text-outline hover:text-secondary underline underline-offset-2 transition-colors" data-report-name="${shop.name}">정보가 달라졌나요? 제보하기</button>
            </div>
        `).join('');

        listEl.querySelectorAll('[data-name]').forEach(card => {
            card.addEventListener('click', () => {
                const shop = allShops.find(s => s.name === card.dataset.name);
                if (shop) selectShop(shop);
            });
        });

        listEl.querySelectorAll('.shop-link-icon').forEach(link => {
            link.addEventListener('click', (e) => e.stopPropagation());
        });
    }

    addMarkers(shops);
}

function applyFilters() {
    renderList();
}

function goToMyLocation() {
    if (!navigator.geolocation) {
        alert('이 브라우저에서는 위치 정보를 사용할 수 없습니다.');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude } = pos.coords;
            map.setView([latitude, longitude], 15, { animate: true });
        },
        () => {
            alert('위치 정보를 가져오지 못했습니다. 브라우저의 위치 권한을 허용했는지 확인해주세요.');
        }
    );
}

function toggleFilterPanel(panelId, iconId) {
    const panel = document.getElementById(panelId);
    const icon = document.getElementById(iconId);
    const isOpen = !panel.classList.contains('hidden');
    panel.classList.toggle('hidden');
    icon.textContent = isOpen ? 'expand_more' : 'expand_less';
}

function wireControls() {
    document.getElementById('locate-btn').addEventListener('click', goToMyLocation);

    document.getElementById('region-toggle-btn').addEventListener('click', () => {
        toggleFilterPanel('region-filters-panel', 'region-toggle-icon');
    });

    document.getElementById('category-toggle-btn').addEventListener('click', () => {
        toggleFilterPanel('tag-filters-panel', 'category-toggle-icon');
    });

    document.getElementById('shop-search').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        applyFilters();
    });

    document.querySelectorAll('#tag-filters .tag-chip').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#tag-filters .tag-chip').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeTag = btn.dataset.tag;
            applyFilters();
        });
    });

    document.querySelectorAll('#region-filters .tag-chip').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#region-filters .tag-chip').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeRegion = btn.dataset.region;
            applyFilters();
            fitMapToFilteredShops();
        });
    });
}

async function loadShops() {
    try {
        const res = await fetch('shops.json');
        allShops = await res.json();
    } catch (e) {
        console.error('shops.json을 불러오지 못했습니다. build_shops_json.py를 먼저 실행했는지 확인하세요.', e);
        allShops = [];
    }
    renderList();
}

initMap();
wireControls();
loadShops();
