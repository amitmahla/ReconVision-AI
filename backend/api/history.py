from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
import os
from backend.database.models import get_db, ProcessingHistory

router = APIRouter()
BASE_URL = os.getenv("BASE_URL", "http://localhost:8000")

def _serialize(r):
    return {
        "id": r.id,
        "module_name": r.module_name,
        "input_image_url": f"{BASE_URL}/uploads/{r.input_image}",
        "output_image_url": f"{BASE_URL}/outputs/{r.output_image}",
        "processing_time": r.processing_time,
        "resolution_before": r.resolution_before,
        "resolution_after": r.resolution_after,
        "psnr": r.psnr,
        "ssim": r.ssim,
        "file_size_kb": r.file_size_kb,
        "created_at": r.created_at.isoformat() if r.created_at else None,
    }

@router.get("")
async def get_history(
    module: Optional[str] = Query(None, description="satellite | thermal"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    q = db.query(ProcessingHistory)
    if module and module != "all":
        q = q.filter(ProcessingHistory.module_name == module)
    total = q.count()
    rows = q.order_by(ProcessingHistory.created_at.desc()).offset(offset).limit(limit).all()
    return {"total": total, "offset": offset, "limit": limit, "results": [_serialize(r) for r in rows]}

@router.delete("/{history_id}")
async def delete_history(history_id: int, db: Session = Depends(get_db)):
    row = db.query(ProcessingHistory).filter(ProcessingHistory.id == history_id).first()
    if not row:
        raise HTTPException(404, "Record not found")
    db.delete(row); db.commit()
    return {"status": "deleted", "id": history_id}

@router.get("/stats")
async def get_stats(db: Session = Depends(get_db)):
    total = db.query(ProcessingHistory).count()
    sat = db.query(ProcessingHistory).filter(ProcessingHistory.module_name=="satellite").count()
    thm = db.query(ProcessingHistory).filter(ProcessingHistory.module_name=="thermal").count()
    return {"total": total, "satellite": sat, "thermal": thm}
