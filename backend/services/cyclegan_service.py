"""
CycleGAN Service - Thermal-to-Visible Image Translation
Uses pretrained CycleGAN generator for IR→RGB conversion.
Falls back to adaptive colorization when weights absent.
"""
import os, time, uuid, logging
import numpy as np
import cv2

logger = logging.getLogger(__name__)

MODELS_DIR = os.getenv("MODELS_DIR", "/app/models/cyclegan")
OUTPUT_DIR = os.getenv("OUTPUT_DIR", "/app/outputs")

_model = None

def _load_model():
    global _model
    if _model is not None:
        return _model
    weights = os.path.join(MODELS_DIR, "thermal2visible_G.pth")
    if os.path.exists(weights):
        try:
            import torch
            from backend.models_arch.cyclegan_gen import ResNetGenerator
            gen = ResNetGenerator(input_nc=3, output_nc=3, n_residual_blocks=9)
            state = torch.load(weights, map_location="cpu")
            gen.load_state_dict(state)
            gen.eval()
            _model = gen
            logger.info("CycleGAN weights loaded")
        except Exception as e:
            logger.warning("CycleGAN load failed: %s — using mock", e)
            _model = "mock"
    else:
        logger.info("No CycleGAN weights at %s — using mock pipeline", weights)
        _model = "mock"
    return _model


def _torch_infer(model, bgr: np.ndarray) -> np.ndarray:
    import torch
    resized = cv2.resize(bgr, (256, 256))
    rgb = resized[:, :, ::-1].astype(np.float32) / 127.5 - 1.0
    t = torch.from_numpy(np.transpose(rgb, (2, 0, 1))).unsqueeze(0)
    with torch.no_grad():
        out = model(t).squeeze().clamp(-1, 1).numpy()
    out = np.transpose(out, (1, 2, 0))
    out = ((out + 1) * 127.5).clip(0, 255).astype(np.uint8)
    return cv2.cvtColor(out, cv2.COLOR_RGB2BGR)


def _mock_translate(bgr: np.ndarray) -> np.ndarray:
    """Adaptive thermal colorization — demo when weights absent."""
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY) if len(bgr.shape)==3 else bgr.copy()
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8,8))
    eq = clahe.apply(gray)
    base = cv2.applyColorMap(eq, cv2.COLORMAP_BONE)
    hsv = cv2.cvtColor(base, cv2.COLOR_BGR2HSV).astype(np.int32)
    hsv[:,:,1] = np.clip(hsv[:,:,1] + 40, 0, 255)
    hsv[:,:,2] = np.clip(hsv[:,:,2] + 15, 0, 255)
    colored = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)
    result = cv2.bilateralFilter(colored, 9, 75, 75)
    # Slightly enhance edges
    edges = cv2.Canny(gray, 30, 80)
    edges_3ch = cv2.cvtColor(edges, cv2.COLOR_GRAY2BGR).astype(np.float32) / 255.0
    result = np.clip(result.astype(np.float32) - edges_3ch * 8, 0, 255).astype(np.uint8)
    return cv2.normalize(result, None, 0, 255, cv2.NORM_MINMAX)


def process_thermal_image(image_path: str) -> dict:
    t0 = time.time()
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError(f"Cannot read image: {image_path}")
    h, w = img.shape[:2]
    model = _load_model()
    visible = _torch_infer(model, img) if model != "mock" else _mock_translate(img)
    fname = f"thermal_{uuid.uuid4().hex[:12]}.png"
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    cv2.imwrite(os.path.join(OUTPUT_DIR, fname), visible)
    size_kb = round(os.path.getsize(os.path.join(OUTPUT_DIR, fname)) / 1024, 1)
    return {
        "output_filename": fname,
        "processing_time": round(time.time() - t0, 2),
        "input_resolution": f"{w}x{h}",
        "output_resolution": f"{visible.shape[1]}x{visible.shape[0]}",
        "file_size_kb": size_kb,
    }
