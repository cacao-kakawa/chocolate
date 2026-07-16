// Shop/Class map + search, powered by shops.json (built from 초콜릿전문점정보.xlsx via build_shops_json.py)

let map;
let allShops = [];
let markers = new Map(); // shop.name -> L.marker
let activeTag = 'all';
let searchQuery = '';

function initMap() {
    map = L.map('map', { zoomControl: true }).setView([37.5665, 126.9780], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);
}

function makeIcon(selected) {
    return L.divIcon({
        className: '',
        html: `<div class="shop-marker${selected ? ' selected' : ''}"></div>`,
        iconSize: selected ? [24, 24] : [18, 18]
    });
}

function addMarkers(shops) {
    markers.forEach(m => map.removeLayer(m));
    markers.clear();

    shops.forEach(shop => {
        if (shop.lat == null || shop.lng == null) return;
        const marker = L.marker([shop.lat, shop.lng], { icon: makeIcon(false) }).addTo(map);
        marker.bindPopup(popupHtml(shop));
        marker.on('click', () => selectShop(shop));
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
        map.setView([shop.lat, shop.lng], 15, { animate: true });
        const marker = markers.get(shop.name);
        if (marker) marker.openPopup();
    }
}

function filteredShops() {
    return allShops.filter(shop => {
        const matchesTag = activeTag === 'all' || shop.categories.includes(activeTag);
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch = !q || shop.name.toLowerCase().includes(q) || shop.address.toLowerCase().includes(q);
        return matchesTag && matchesSearch;
    });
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
            <div class="p-6 hover:bg-surface transition-colors cursor-pointer group" data-name="${shop.name}">
                <h2 class="font-headline-md text-headline-md text-primary mb-1">${shop.name}</h2>
                <p class="font-body-md text-on-surface-variant mb-2">${shop.address}${shop.lat == null ? ' <span class="text-label-sm">(지도 표시 준비중)</span>' : ''}</p>
                <div class="mb-2">${shop.categories.map(t => `<span class="shop-card-tag">${t}</span>`).join('')}</div>
                <div class="flex gap-4 text-label-sm text-on-surface-variant">
                    ${shop.phone ? `<span class="flex items-center gap-1"><span class="material-symbols-outlined text-sm">call</span>${shop.phone}</span>` : ''}
                    ${shop.instagram ? `<span class="flex items-center gap-1"><span class="material-symbols-outlined text-sm">photo_camera</span>${shop.instagram}</span>` : ''}
                </div>
            </div>
        `).join('');

        listEl.querySelectorAll('[data-name]').forEach(card => {
            card.addEventListener('click', () => {
                const shop = allShops.find(s => s.name === card.dataset.name);
                if (shop) selectShop(shop);
            });
        });
    }

    addMarkers(shops);
}

function applyFilters() {
    renderList();
}

function wireControls() {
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
