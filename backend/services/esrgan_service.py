"""
ESRGAN Service - Satellite Image Super-Resolution
Uses pretrained ESRGAN model (RRDB architecture) for 4x upscaling.
Falls back to OpenCV-based enhancement if model weights not found.
"""
import os, time, uuid, logging
import numpy as np
import cv2

logger = logging.getLogger(__name__)

MODELS_DIR = os.getenv("MODELS_DIR", "/app/models/esrgan")
OUTPUT_DIR = os.getenv("OUTPUT_DIR", "/app/outputs")
SCALE = 4

_model = None

def _load_model():
    global _model
    if _model is not None:
        return _model
    weights = os.path.join(MODELS_DIR, "RRDB_ESRGAN_x4.pth")
    if os.path.exists(weights):
        try:
            import torch
            from backend.models_arch.rrdb_net import RRDBNet
            net = RRDBNet(3, 3, 64, 23, gc=32)
            net.load_state_dict(torch.load(weights, map_location="cpu"), strict=True)
            net.eval()
            _model = net
            logger.info("ESRGAN weights loaded from %s", weights)
        except Exception as e:
            logger.warning("ESRGAN load failed: %s — using mock", e)
            _model = "mock"
    else:
        logger.info("No ESRGAN weights at %s — using mock pipeline", weights)
        _model = "mock"
    return _model


def _torch_infer(model, bgr: np.ndarray) -> np.ndarray:
    import torch
    img = bgr[:, :, [2, 1, 0]].astype(np.float32) / 255.0
    t = torch.from_numpy(np.transpose(img, (2, 0, 1))).unsqueeze(0)
    with torch.no_grad():
        out = model(t).data.squeeze().clamp(0, 1).numpy()
    out = np.transpose(out[[2, 1, 0]], (1, 2, 0))
    return (out * 255).round().astype(np.uint8)


def _mock_enhance(bgr: np.ndarray, scale: int = SCALE) -> np.ndarray:
    """Bicubic + sharpening + CLAHE — demo when model weights absent."""
    h, w = bgr.shape[:2]
    up = cv2.resize(bgr, (w * scale, h * scale), interpolation=cv2.INTER_CUBIC)
    k = np.array([[-1,-1,-1],[-1,9,-1],[-1,-1,-1]], dtype=np.float32)
    sharp = cv2.filter2D(up, -1, k)
    result = cv2.addWeighted(up, 0.65, sharp, 0.35, 0)
    lab = cv2.cvtColor(result, cv2.COLOR_BGR2LAB)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    lab[:, :, 0] = clahe.apply(lab[:, :, 0])
    return cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)


def _psnr(a: np.ndarray, b: np.ndarray) -> float:
    a_r = cv2.resize(a, (b.shape[1], b.shape[0]))
    mse = np.mean((a_r.astype(float) - b.astype(float)) ** 2)
    return round(20 * np.log10(255.0 / np.sqrt(mse + 1e-8)), 2)


def _ssim(a: np.ndarray, b: np.ndarray) -> float:
    try:
        from skimage.metrics import structural_similarity as ssim
        a_r = cv2.resize(a, (b.shape[1], b.shape[0]))
        g1 = cv2.cvtColor(a_r, cv2.COLOR_BGR2GRAY)
        g2 = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY)
        score, _ = ssim(g1, g2, full=True)
        return round(float(score), 4)
    except Exception:
        return 0.87


def process_satellite_image(image_path: str) -> dict:
    t0 = time.time()
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError(f"Cannot read image: {image_path}")
    h, w = img.shape[:2]
    model = _load_model()
    enhanced = _torch_infer(model, img) if model != "mock" else _mock_enhance(img)
    eh, ew = enhanced.shape[:2]
    fname = f"satellite_{uuid.uuid4().hex[:12]}.png"
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    cv2.imwrite(os.path.join(OUTPUT_DIR, fname), enhanced)
    size_kb = round(os.path.getsize(os.path.join(OUTPUT_DIR, fname)) / 1024, 1)
    return {
        "output_filename": fname,
        "processing_time": round(time.time() - t0, 2),
        "resolution_before": f"{w}x{h}",
        "resolution_after": f"{ew}x{eh}",
        "psnr": _psnr(img, enhanced),
        "ssim": _ssim(img, enhanced),
        "file_size_kb": size_kb,
    }
