# ReconVision AI

> **GAN-Based Surveillance Image Enhancement Platform**

A production-ready, fully Dockerized full-stack web application providing two AI-powered image processing modules for surveillance and reconnaissance use cases.

---

## Architecture

```
reconvision/
├── backend/                   # FastAPI · Python 3.11
│   ├── api/
│   │   ├── satellite.py       # POST /api/satellite/process
│   │   ├── thermal.py         # POST /api/thermal/process
│   │   └── history.py         # GET/DELETE /api/history
│   ├── services/
│   │   ├── esrgan_service.py  # ESRGAN inference + mock fallback
│   │   └── cyclegan_service.py# CycleGAN inference + mock fallback
│   ├── models_arch/
│   │   ├── rrdb_net.py        # ESRGAN RRDB architecture
│   │   └── cyclegan_gen.py    # CycleGAN ResNet generator
│   ├── database/
│   │   └── models.py          # SQLAlchemy ORM + PostgreSQL
│   └── main.py                # FastAPI app entry
├── frontend/                  # React 18 · Vite · Tailwind CSS
│   └── src/
│       ├── pages/
│       │   ├── Home.jsx       # Landing + module cards
│       │   ├── Satellite.jsx  # ESRGAN module UI
│       │   ├── Thermal.jsx    # CycleGAN module UI
│       │   └── History.jsx    # Processing history
│       └── components/
│           ├── Dropzone.jsx   # Drag-and-drop upload
│           ├── CompareSlider.jsx # Interactive before/after
│           ├── Loader.jsx     # Animated processing status
│           └── Metrics.jsx    # PSNR / SSIM / timing panel
├── models/
│   ├── esrgan/                # Place RRDB_ESRGAN_x4.pth here
│   └── cyclegan/              # Place thermal2visible_G.pth here
├── database/init.sql
├── docker-compose.yml
└── README.md
```

---

## Quick Start (Docker)

**Prerequisites:** Docker 24+, Docker Compose 2+

```bash
git clone https://github.com/yourorg/reconvision-ai
cd reconvision-ai

docker-compose up --build
```

| Service   | URL                          |
|-----------|------------------------------|
| Frontend  | http://localhost:3000        |
| Backend   | http://localhost:8000        |
| API Docs  | http://localhost:8000/docs   |
| Database  | localhost:5432               |

---

## Local Development

### Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

export DATABASE_URL="postgresql://reconvision:reconvision123@localhost:5432/reconvision_db"
export BASE_URL="http://localhost:8000"
export PYTHONPATH=$(pwd)/..

uvicorn backend.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev   # → http://localhost:5173
```

---

## AI Models

### Module 1 — ESRGAN (Satellite Super-Resolution)

| Attribute     | Value |
|---------------|-------|
| Architecture  | RRDB (Residual-in-Residual Dense Block) |
| Generator     | 23 RRDB blocks, no batch norm |
| Scale         | 4× upscaling |
| Loss          | Perceptual + relativistic adversarial |
| Training data | DIV2K, Flickr2K |

**Get pretrained weights:**
```bash
# Download RRDB_ESRGAN_x4.pth (~63MB) from the ESRGAN release page:
# https://github.com/xinntao/ESRGAN/releases/tag/v0.1.0
cp RRDB_ESRGAN_x4.pth models/esrgan/
```

**Without weights:** Falls back to bicubic 4× + unsharp mask + CLAHE.

### Module 2 — CycleGAN (Thermal → Visible)

| Attribute     | Value |
|---------------|-------|
| Generator     | ResNet with 9 residual blocks |
| Norm          | Instance Normalization |
| Task          | Unpaired thermal IR → visible RGB |
| Training data | FLIR ADAS Dataset |

**Get pretrained weights:**
```bash
# Train with pytorch-CycleGAN-and-pix2pix on FLIR ADAS data, or use community weights.
# Place as: models/cyclegan/thermal2visible_G.pth
```

**Without weights:** Falls back to adaptive CLAHE + bilateral colorization.

---

## API Reference

### `POST /api/satellite/process`
```json
// Request: multipart/form-data  image=<file>
// Response:
{
  "status": "success",
  "image_url": "http://localhost:8000/outputs/satellite_abc.png",
  "input_url":  "http://localhost:8000/uploads/sat_in_xyz.jpg",
  "processing_time": 2.14,
  "resolution_before": "256x256",
  "resolution_after":  "1024x1024",
  "psnr": 28.45,
  "ssim": 0.8812,
  "file_size_kb": 412.3,
  "history_id": 7
}
```

### `POST /api/thermal/process`
```json
// Request: multipart/form-data  image=<file>
// Response:
{
  "status": "success",
  "image_url": "http://localhost:8000/outputs/thermal_def.png",
  "processing_time": 1.07,
  "input_resolution": "320x240",
  "output_resolution": "320x240",
  "history_id": 8
}
```

### `GET /api/history?module=satellite&limit=20&offset=0`
### `DELETE /api/history/{id}`
### `GET /api/history/stats`

---

## Environment Variables

| Variable       | Default                                                    |
|----------------|------------------------------------------------------------|
| `DATABASE_URL` | `postgresql://reconvision:reconvision123@postgres:5432/reconvision_db` |
| `BASE_URL`     | `http://localhost:8000`                                    |
| `UPLOAD_DIR`   | `/app/uploads`                                             |
| `OUTPUT_DIR`   | `/app/outputs`                                             |
| `MODELS_DIR`   | `/app/models`                                              |

---

## Datasets

- **DIV2K** — 1000 diverse 2K images for SISR: https://data.vision.ee.ethz.ch/cvl/DIV2K/
- **Flickr2K** — 2650 high-res images: https://github.com/limbee/NTIRE2017
- **FLIR ADAS** — Annotated thermal driving dataset: https://www.flir.com/oem/adas/adas-dataset-form/
- **CVC-14** — Paired thermal/visible pedestrian data: http://adas.cvc.uab.es/elektra/enigma-portfolio/cvc-14-dataset/

---

## License

MIT License
