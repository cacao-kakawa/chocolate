"""
초콜릿전문점정보.xlsx 를 읽어서 shopclass.html이 사용하는 shops.json을 생성한다.

사용법:
    python build_shops_json.py

엑셀 정보를 수정한 뒤에는 이 스크립트를 다시 실행하면 shops.json이 최신 내용으로 갱신된다.
주소 -> 좌표 변환(지오코딩)은 무료 OpenStreetMap Nominatim 서비스를 사용하며,
결과는 geocode_cache.json에 저장해서 같은 주소를 다시 조회하지 않는다.
"""
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

import pandas as pd

BASE_DIR = Path(__file__).parent
EXCEL_PATH = BASE_DIR / "초콜릿전문점정보.xlsx"
CACHE_PATH = BASE_DIR / "geocode_cache.json"
OUTPUT_PATH = BASE_DIR / "shops.json"

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
USER_AGENT = "KAKAWA-shop-map/1.0 (contact: kakawa-site-admin)"

VALID_TAGS = ["빈투바초콜릿", "봉봉초콜릿", "핫초콜릿", "초콜릿클래스", "수제초콜릿"]

# 주소 맨 앞 시/도 표기 -> 지역 필터 그룹
REGION_PREFIXES = [
    ("서울", "서울"),
    ("경기", "경기"),
    ("인천", "인천"),
    ("강원", "강원"),
    ("충남", "충청"), ("충북", "충청"), ("충청", "충청"), ("대전", "충청"), ("세종", "충청"),
    ("경남", "경상"), ("경북", "경상"), ("경상", "경상"), ("대구", "경상"), ("부산", "경상"), ("울산", "경상"),
    ("전남", "전라"), ("전북", "전라"), ("전라", "전라"), ("광주", "전라"),
    ("제주", "제주"),
]


def region_from_address(address):
    if not address:
        return None
    first_word = address.strip().split()[0]
    for prefix, region in REGION_PREFIXES:
        if first_word.startswith(prefix):
            return region
    print(f"  [지역 인식 못함] {address}")
    return None


def load_cache():
    if CACHE_PATH.exists():
        with open(CACHE_PATH, encoding="utf-8") as f:
            return json.load(f)
    return {}


def save_cache(cache):
    with open(CACHE_PATH, "w", encoding="utf-8") as f:
        json.dump(cache, f, ensure_ascii=False, indent=2)


def geocode(address, cache):
    if address in cache:
        return cache[address]

    query = urllib.parse.urlencode({"q": address, "format": "json", "limit": 1, "countrycodes": "kr"})
    req = urllib.request.Request(f"{NOMINATIM_URL}?{query}", headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            results = json.loads(resp.read().decode("utf-8"))
    except Exception as e:
        print(f"  [실패] {address}: {e}")
        cache[address] = None
        return None

    if not results:
        print(f"  [좌표 못찾음] {address}")
        cache[address] = None
        return None

    coords = {"lat": float(results[0]["lat"]), "lng": float(results[0]["lon"])}
    cache[address] = coords
    return coords


def parse_categories(raw):
    if not isinstance(raw, str) or not raw.strip():
        return []
    tags = [t.strip() for t in raw.split(",") if t.strip()]
    unknown = [t for t in tags if t not in VALID_TAGS]
    if unknown:
        print(f"  [알 수 없는 카테고리] {unknown} (허용값: {VALID_TAGS})")
    return tags


def clean(value):
    if pd.isna(value):
        return ""
    text = str(value).strip()
    return "" if text == "없음" else text


def main():
    df = pd.read_excel(EXCEL_PATH)
    cache = load_cache()
    shops = []
    cache_dirty = False

    for _, row in df.iterrows():
        name = clean(row.get("상호명"))
        address = clean(row.get("주소"))
        if not name or not address:
            continue

        was_cached = address in cache
        coords = geocode(address, cache)
        if not was_cached:
            cache_dirty = True
            time.sleep(1)  # Nominatim 사용 정책: 초당 1건 이하

        shops.append({
            "name": name,
            "address": address,
            "phone": clean(row.get("전화번호")),
            "website": clean(row.get("홈페이지")),
            "instagram": clean(row.get("인스타그램")),
            "shopmall": clean(row.get("쇼핑몰")),
            "categories": parse_categories(row.get("카테고리")),
            "region": region_from_address(address),
            "lat": coords["lat"] if coords else None,
            "lng": coords["lng"] if coords else None,
        })

    if cache_dirty:
        save_cache(cache)

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(shops, f, ensure_ascii=False, indent=2)

    no_coords = [s["name"] for s in shops if s["lat"] is None]
    print(f"\n총 {len(shops)}개 매장 -> {OUTPUT_PATH.name} 생성 완료")
    if no_coords:
        print(f"좌표를 찾지 못한 매장({len(no_coords)}개, 지도에는 표시되지 않음): {no_coords}")


if __name__ == "__main__":
    main()
