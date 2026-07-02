import io
import json
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torchvision.transforms as T
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from torchvision import models


MODEL_PATH = Path("model/damage_classifier.pth")
CLASS_NAMES_PATH = Path("model/class_names.json")
IMG_SIZE = 224
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

DAMAGE_LABELS_UA = {
    "crack": "Тріщина",
    "dent": "Вм'ятина",
    "glass shatter": "Розбите скло",
    "lamp broken": "Розбита фара",
    "scratch": "Подряпина",
    "tire flat": "Пошкоджена шина",
}


app = FastAPI(
    title="CarDD Damage Detector API",
    description="API для визначення типу пошкодження автомобіля за фотографією.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_methods=["*"],
    allow_headers=["*"],
)


class_names: list[str] = []
model: nn.Module | None = None

transform = T.Compose([
    T.Resize((IMG_SIZE, IMG_SIZE)),
    T.ToTensor(),
    T.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])


def load_model() -> None:
    global model, class_names

    if not MODEL_PATH.exists():
        raise RuntimeError(
            f"Файл моделі не знайдено: {MODEL_PATH}\n"
            "Спочатку запустіть навчання у model_training/train_cardd.ipynb"
        )

    if CLASS_NAMES_PATH.exists():
        with open(CLASS_NAMES_PATH, encoding="utf-8") as f:
            class_names = json.load(f)
    else:
        class_names = ["crack", "dent", "glass shatter", "lamp broken", "scratch", "tire flat"]

    backbone = models.efficientnet_b0(weights=None)
    in_features = backbone.classifier[1].in_features
    backbone.classifier[1] = nn.Linear(in_features, len(class_names))
    state = torch.load(MODEL_PATH, map_location=DEVICE, weights_only=True)
    backbone.load_state_dict(state)
    backbone.eval()
    backbone.to(DEVICE)

    model = backbone
    print(f"Модель завантажено ({len(class_names)} класів): {class_names}")


@app.on_event("startup")
async def startup_event() -> None:
    try:
        load_model()
    except RuntimeError as e:
        print(f"⚠️  {e}")


@app.get("/", tags=["health"])
def root():
    return {
        "status": "ok",
        "model_loaded": model is not None,
        "classes": class_names,
        "device": str(DEVICE),
    }


@app.get("/health", tags=["health"])
def health():
    return {"status": "ok", "model_loaded": model is not None}


@app.post("/predict", tags=["prediction"])
async def predict(file: UploadFile = File(...)):

    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Модель ще не завантажена. Перевірте наявність файлу model/damage_classifier.pth",
        )

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Файл має бути зображенням (JPG, PNG, WEBP).")

    raw = await file.read()
    if len(raw) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Файл занадто великий (максимум 10 МБ).")

    try:
        img = Image.open(io.BytesIO(raw)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Не вдалося прочитати зображення.")

    tensor = transform(img).unsqueeze(0).to(DEVICE)

    with torch.no_grad():
        logits = model(tensor)
        probs = torch.softmax(logits, dim=1).squeeze().cpu().numpy()

    top_indices = np.argsort(probs)[::-1]
    top3 = [
        {"label": class_names[i], "confidence": float(probs[i])}
        for i in top_indices[:3]
    ]

    best = top3[0]
    return {
        "damage_type": best["label"],
        "label_ua": DAMAGE_LABELS_UA.get(best["label"], best["label"]),
        "confidence": best["confidence"],
        "top3": top3,
    }
