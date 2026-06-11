from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session
import os, uuid, shutil
from backend.database.models import get_db, ProcessingHistory
from backend.services.esrgan_service import process_satellite_image

router = APIRouter()
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "/app/uploads")
BASE_URL = os.getenv("BASE_URL", "http://localhost:8000")
ALLOWED = {".jpg", ".jpeg", ".png", ".tif", ".tiff"}

@router.post("/process")
async def process_satellite(image: UploadFile = File(...), db: Session = Depends(get_db)):
    ext = os.path.splitext(image.filename or "img.jpg")[1].lower()
    if ext not in ALLOWED:
        raise HTTPException(400, f"Unsupported format. Allowed: {', '.join(ALLOWED)}")
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    fname = f"sat_in_{uuid.uuid4().hex[:10]}{ext}"
    fpath = os.path.join(UPLOAD_DIR, fname)
    with open(fpath, "wb") as f:
        shutil.copyfileobj(image.file, f)
    try:
        r = process_satellite_image(fpath)
        row = ProcessingHistory(
            module_name="satellite", input_image=fname,
            output_image=r["output_filename"],
            processing_time=r["processing_time"],
            resolution_before=r["resolution_before"],
            resolution_after=r["resolution_after"],
            psnr=r["psnr"], ssim=r["ssim"],
            file_size_kb=r["file_size_kb"],
        )
        db.add(row); db.commit(); db.refresh(row)
        return {
            "status": "success",
            "image_url": f"{BASE_URL}/outputs/{r['output_filename']}",
            "input_url": f"{BASE_URL}/uploads/{fname}",
            "processing_time": r["processing_time"],
            "resolution_before": r["resolution_before"],
            "resolution_after": r["resolution_after"],
            "psnr": r["psnr"], "ssim": r["ssim"],
            "file_size_kb": r["file_size_kb"],
            "history_id": row.id,
        }
    except Exception as e:
        raise HTTPException(500, f"Processing failed: {e}")
