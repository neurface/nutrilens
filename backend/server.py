from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import json
import logging
import base64
import uuid
import tempfile
import re
from pathlib import Path
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'nutrilens')]

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY')

# Provider selection: prefer direct Gemini SDK if GEMINI_API_KEY set,
# else fall back to Emergent Universal Key.
USE_DIRECT_GEMINI = bool(GEMINI_API_KEY)

if USE_DIRECT_GEMINI:
    from google import genai as google_genai
    from google.genai import types as google_genai_types
    _gemini_client = google_genai.Client(api_key=GEMINI_API_KEY)
else:
    from emergentintegrations.llm.chat import LlmChat, UserMessage, FileContentWithMimeType

app = FastAPI(title="NutriLens AI", description="Yemek fotoğrafından besin analizi")
api_router = APIRouter(prefix="/api")

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# ---------- Models ----------
class AnalyzeRequest(BaseModel):
    image_base64: str  # data URL or raw base64
    mime_type: Optional[str] = "image/jpeg"


class AnalysisResult(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    food_name: str
    plate_type: str
    fullness_percentage: int
    portions: float
    calories: int
    protein: float  # grams
    carbs: float
    fat: float
    fiber: float
    sugar: float = 0.0
    vitamins: List[str] = Field(default_factory=list)
    description: str = ""
    confidence: int = 80
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ---------- Helpers ----------
SYSTEM_PROMPT = """Sen profesyonel bir beslenme uzmanı ve görsel analiz uzmanısın.
Verilen yemek fotoğrafını analiz et ve KESİNLİKLE sadece geçerli JSON formatında cevap ver, başka hiçbir metin ekleme.

JSON şeması (alanlar Türkçe değerlerle doldurulacak):
{
  "food_name": "Yemeğin adı (Türkçe)",
  "plate_type": "Tabak türü (örn. 'Yuvarlak porselen tabak', 'Kase', 'Düz seramik tabak')",
  "fullness_percentage": 0-100 arası tam sayı,
  "portions": 0.5 ile 5 arası ondalık sayı (porsiyon sayısı),
  "calories": tam sayı (toplam kalori - kcal),
  "protein": ondalık sayı (gram),
  "carbs": ondalık sayı (gram),
  "fat": ondalık sayı (gram),
  "fiber": ondalık sayı (gram),
  "sugar": ondalık sayı (gram),
  "vitamins": ["A", "C", "D", "B12"] gibi içerdiği başlıca vitaminler,
  "description": "Yemeğin kısa Türkçe açıklaması ve beslenme yorumu (1-2 cümle)",
  "confidence": 0-100 arası analiz güven yüzdesi
}

Eğer görsel yemek içermiyorsa food_name 'Bilinmeyen' olsun ve diğer alanlar 0 olsun.
SADECE JSON döndür, kod blok işareti (```) kullanma."""


def extract_json(text: str) -> dict:
    """Extract JSON object from LLM text response (handles ```json blocks)."""
    text = text.strip()
    # Strip code fences
    text = re.sub(r"^```(?:json)?", "", text).strip()
    text = re.sub(r"```$", "", text).strip()
    # Try direct parse
    try:
        return json.loads(text)
    except Exception:
        pass
    # Find first { ... } block
    match = re.search(r"\{[\s\S]*\}", text)
    if match:
        try:
            return json.loads(match.group(0))
        except Exception as e:
            logger.error(f"JSON parse error: {e}; text: {text[:500]}")
            raise HTTPException(status_code=500, detail="AI cevabı ayrıştırılamadı.")
    raise HTTPException(status_code=500, detail="AI cevabı geçersiz formatta.")


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"message": "NutriLens AI API"}


@api_router.post("/analyze", response_model=AnalysisResult)
async def analyze_food(payload: AnalyzeRequest):
    if not (EMERGENT_LLM_KEY or GEMINI_API_KEY):
        raise HTTPException(status_code=500, detail="LLM anahtarı yapılandırılmamış.")

    # Strip data URL prefix if present
    img_b64 = payload.image_base64
    mime = payload.mime_type or "image/jpeg"
    if img_b64.startswith("data:"):
        try:
            header, b64data = img_b64.split(",", 1)
            mt = re.search(r"data:([^;]+);", header)
            if mt:
                mime = mt.group(1)
            img_b64 = b64data
        except Exception:
            raise HTTPException(status_code=400, detail="Geçersiz görsel formatı.")

    # Map mime to file extension
    ext_map = {
        "image/jpeg": ".jpg",
        "image/jpg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
    }
    if mime not in ext_map:
        mime = "image/jpeg"
    ext = ext_map[mime]

    # Decode bytes
    try:
        img_bytes = base64.b64decode(img_b64)
    except Exception:
        raise HTTPException(status_code=400, detail="Görsel base64 ayrıştırılamadı.")

    tmp_path = None
    try:
        if USE_DIRECT_GEMINI:
            # Direct Google Gen AI SDK path (used in Render/Netlify deploys)
            part = google_genai_types.Part.from_bytes(data=img_bytes, mime_type=mime)
            response = await _gemini_client.aio.models.generate_content(
                model="gemini-2.5-pro",
                contents=[
                    SYSTEM_PROMPT,
                    part,
                    "Bu yemek fotoğrafını analiz et ve istenen JSON formatında yanıt ver.",
                ],
                config=google_genai_types.GenerateContentConfig(
                    response_mime_type="application/json",
                    temperature=0.4,
                ),
            )
            response_text = response.text or ""
        else:
            # Emergent Universal Key path (default on Emergent platform)
            with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
                tmp.write(img_bytes)
                tmp_path = tmp.name

            chat = LlmChat(
                api_key=EMERGENT_LLM_KEY,
                session_id=f"nutrilens-{uuid.uuid4()}",
                system_message=SYSTEM_PROMPT,
            ).with_model("gemini", "gemini-3.1-pro-preview")

            file_content = FileContentWithMimeType(
                file_path=tmp_path,
                mime_type=mime,
            )
            user_msg = UserMessage(
                text="Bu yemek fotoğrafını analiz et ve istenen JSON formatında yanıt ver.",
                file_contents=[file_content],
            )
            response_text = await chat.send_message(user_msg)

        logger.info(f"LLM response: {response_text[:500]}")
        data = extract_json(response_text)

        # Normalize and coerce types safely
        def num(v, default=0, cast=float):
            try:
                return cast(v)
            except Exception:
                return default

        result = AnalysisResult(
            food_name=str(data.get("food_name", "Bilinmeyen")),
            plate_type=str(data.get("plate_type", "Belirsiz")),
            fullness_percentage=max(0, min(100, num(data.get("fullness_percentage", 0), 0, int))),
            portions=num(data.get("portions", 1), 1.0, float),
            calories=num(data.get("calories", 0), 0, int),
            protein=num(data.get("protein", 0), 0.0, float),
            carbs=num(data.get("carbs", 0), 0.0, float),
            fat=num(data.get("fat", 0), 0.0, float),
            fiber=num(data.get("fiber", 0), 0.0, float),
            sugar=num(data.get("sugar", 0), 0.0, float),
            vitamins=list(data.get("vitamins", [])) if isinstance(data.get("vitamins", []), list) else [],
            description=str(data.get("description", "")),
            confidence=max(0, min(100, num(data.get("confidence", 80), 80, int))),
        )

        # Save to MongoDB (anonymous history pool)
        doc = result.model_dump()
        await db.analyses.insert_one(doc)

        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.exception(f"Analysis error: {e}")
        raise HTTPException(status_code=500, detail=f"Analiz sırasında hata: {str(e)}")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except Exception:
                pass


@api_router.get("/analyses/recent", response_model=List[AnalysisResult])
async def get_recent_analyses(limit: int = 20):
    cursor = db.analyses.find({}, {"_id": 0}).sort("created_at", -1).limit(limit)
    items = await cursor.to_list(length=limit)
    return items


# Mount router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
