# ReconVision AI — Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     DOCKER NETWORK                       │
│                                                         │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────┐ │
│  │   Frontend   │    │   Backend    │    │ PostgreSQL│ │
│  │  React+Vite  │───▶│  FastAPI     │───▶│   DB      │ │
│  │  Nginx :80   │    │  Uvicorn     │    │  :5432    │ │
│  │  Port: 3000  │    │  Port: 8000  │    │           │ │
│  └──────────────┘    └──────┬───────┘    └───────────┘ │
│                             │                           │
│                    ┌────────▼────────┐                  │
│                    │   AI Services   │                  │
│                    │                │                  │
│                    │ ┌────────────┐ │                  │
│                    │ │ ESRGAN     │ │                  │
│                    │ │ Satellite  │ │                  │
│                    │ │ 4× SR      │ │                  │
│                    │ └────────────┘ │                  │
│                    │                │                  │
│                    │ ┌────────────┐ │                  │
│                    │ │ CycleGAN   │ │                  │
│                    │ │ Thermal    │ │                  │
│                    │ │ IR→RGB     │ │                  │
│                    │ └────────────┘ │                  │
│                    └────────────────┘                  │
│                                                         │
│  Volume: ./uploads  ./outputs  ./models                 │
└─────────────────────────────────────────────────────────┘
```

## Data Flow

1. User uploads image via React frontend
2. Axios posts multipart/form-data to FastAPI endpoint
3. Backend saves to /uploads, calls AI service
4. AI service runs inference (PyTorch or OpenCV fallback)
5. Output saved to /outputs, record written to PostgreSQL
6. Backend returns JSON with image URLs and metrics
7. Frontend renders CompareSlider + MetricsPanel
