"""Backend tests for NutriLens AI - Turkish food analysis API."""
import os
import base64
import requests
import pytest
from pathlib import Path

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
if not BASE_URL:
    # Fallback: read from frontend/.env
    env_path = Path('/app/frontend/.env')
    for line in env_path.read_text().splitlines():
        if line.startswith('REACT_APP_BACKEND_URL='):
            BASE_URL = line.split('=', 1)[1].strip().rstrip('/')

API = f"{BASE_URL}/api"
IMG_PATH = Path('/tmp/test_food.jpg')


@pytest.fixture(scope="session")
def food_image_b64():
    """Download a real food image and return base64."""
    if not IMG_PATH.exists():
        # Public Wikimedia food image (small)
        url = "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Good_Food_Display_-_NCI_Visuals_Online.jpg/640px-Good_Food_Display_-_NCI_Visuals_Online.jpg"
        r = requests.get(url, timeout=30)
        assert r.status_code == 200
        IMG_PATH.write_bytes(r.content)
    return base64.b64encode(IMG_PATH.read_bytes()).decode()


# --- Health check ---
def test_root_health():
    r = requests.get(f"{API}/", timeout=15)
    assert r.status_code == 200
    data = r.json()
    assert "message" in data


# --- Analyze: validation errors ---
def test_analyze_missing_image_field():
    r = requests.post(f"{API}/analyze", json={}, timeout=15)
    assert r.status_code == 422


def test_analyze_invalid_base64():
    r = requests.post(f"{API}/analyze", json={"image_base64": "!!!not-base64!!!", "mime_type": "image/jpeg"}, timeout=30)
    # Either 400 (decode fail) or 500 (downstream)
    assert r.status_code in (400, 500)


# --- Analyze: successful flow with real food image ---
def test_analyze_real_food_image_raw_b64(food_image_b64):
    r = requests.post(
        f"{API}/analyze",
        json={"image_base64": food_image_b64, "mime_type": "image/jpeg"},
        timeout=120,
    )
    assert r.status_code == 200, f"Body: {r.text[:500]}"
    data = r.json()
    required = ["id", "food_name", "plate_type", "fullness_percentage", "portions",
                "calories", "protein", "carbs", "fat", "fiber", "sugar",
                "vitamins", "description", "confidence", "created_at"]
    for k in required:
        assert k in data, f"Missing field: {k}"
    assert isinstance(data["id"], str) and len(data["id"]) > 0
    assert isinstance(data["food_name"], str)
    assert isinstance(data["vitamins"], list)
    assert 0 <= data["fullness_percentage"] <= 100
    assert 0 <= data["confidence"] <= 100
    assert isinstance(data["calories"], int)


def test_analyze_data_url_prefix(food_image_b64):
    data_url = f"data:image/jpeg;base64,{food_image_b64}"
    r = requests.post(
        f"{API}/analyze",
        json={"image_base64": data_url},
        timeout=120,
    )
    assert r.status_code == 200, f"Body: {r.text[:500]}"
    data = r.json()
    assert "food_name" in data and "calories" in data


def test_analyze_unsupported_mime_fallback(food_image_b64):
    r = requests.post(
        f"{API}/analyze",
        json={"image_base64": food_image_b64, "mime_type": "image/bmp"},
        timeout=120,
    )
    # Server falls back to jpeg
    assert r.status_code == 200, f"Body: {r.text[:500]}"


# --- Recent analyses ---
def test_recent_analyses_no_objectid():
    r = requests.get(f"{API}/analyses/recent", timeout=15)
    assert r.status_code == 200
    items = r.json()
    assert isinstance(items, list)
    for it in items:
        assert "_id" not in it, "MongoDB _id should not leak"
        # Should have core fields
        if items:
            assert "food_name" in it
            assert "calories" in it


def test_recent_analyses_limit():
    r = requests.get(f"{API}/analyses/recent?limit=5", timeout=15)
    assert r.status_code == 200
    items = r.json()
    assert isinstance(items, list)
    assert len(items) <= 5
