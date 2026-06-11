from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session
import os, uuid, shutil
from backend.database.models import get_db, ProcessingHistory
from backend.services.cyclegan_service import process_thermal_image

router = APIRouter()
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "/app/uploads")
BASE_URL = os.getenv("BASE_URL", "http://localhost:8000")
ALLOWED = {".jpg", ".jpeg", ".png", ".tif", ".tiff", ".bmp"}

@router.post("/process")
async def process_thermal(image: UploadFile = File(...), db: Session = Depends(get_db)):
    ext = os.path.splitext(image.filename or "img.png")[1].lower()
    if ext not in ALLOWED:
        raise HTTPException(400, f"Unsupported format. Allowed: {', '.join(ALLOWED)}")
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    fname = f"thm_in_{uuid.uuid4().hex[:10]}{ext}"
    fpath = os.path.join(UPLOAD_DIR, fname)
    with open(fpath, "wb") as f:
        shutil.copyfileobj(image.file, f)
    try:
        r = process_thermal_image(fpath)
        row = ProcessingHistory(
            module_name="thermal", input_image=fname,
            output_image=r["output_filename"],
            processing_time=r["processing_time"],
            file_size_kb=r["file_size_kb"],
        )
        db.add(row); db.commit(); db.refresh(row)
        return {
            "status": "success",
            "image_url": f"{BASE_URL}/outputs/{r['output_filename']}",
            "input_url": f"{BASE_URL}/uploads/{fname}",
            "processing_time": r["processing_time"],
            "input_resolution": r["input_resolution"],
            "output_resolution": r["output_resolution"],
            "file_size_kb": r["file_size_kb"],
            "history_id": row.id,
        }
    except Exception as e:
        raise HTTPException(500, f"Processing failed: {e}")
