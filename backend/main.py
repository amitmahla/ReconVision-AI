from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os, logging

logging.basicConfig(level=logging.INFO)

from backend.database.models import init_db
from backend.api.satellite import router as satellite_router
from backend.api.thermal import router as thermal_router
from backend.api.history import router as history_router

app = FastAPI(
    title="ReconVision AI",
    description="GAN-Based Surveillance Image Enhancement Platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "/app/uploads")
OUTPUT_DIR = os.getenv("OUTPUT_DIR", "/app/outputs")
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")
app.mount("/outputs", StaticFiles(directory=OUTPUT_DIR), name="outputs")

app.include_router(satellite_router, prefix="/api/satellite", tags=["Satellite"])
app.include_router(thermal_router,   prefix="/api/thermal",   tags=["Thermal"])
app.include_router(history_router,   prefix="/api/history",   tags=["History"])

@app.on_event("startup")
async def startup():
    init_db()

@app.get("/")
def root():
    return {"service": "ReconVision AI API", "version": "1.0.0", "status": "online"}

@app.get("/health")
def health():
    return {"status": "healthy"}
