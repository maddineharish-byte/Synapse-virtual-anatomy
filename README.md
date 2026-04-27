# Synapse Virtual Anatomy
### Google Solution Challenge 2026 Submission

> **Copyright © 2026 Synapse Solutions.**
> All Rights Reserved. Proprietary Gesture-to-Mesh Slicing Architecture.
> Alignment: **SDG 3 (Good Health & Well-being)** & **SDG 4 (Quality Education)**.

---

## 🌟 Overview

Synapse is a gesture-driven Augmented Reality (AR) anatomy platform designed to bridge the global medical education gap. By leveraging standard webcams and AI-powered hand tracking, Synapse provides students in resource-limited regions with zero-cost access to high-fidelity anatomical labs.

### Key Features
- **🤖 AI Neural Link**: Real-time hand tracking via MediaPipe (no controllers required).
- **🫀 Interactive Atlas**: Point to identify organs, pinch to view detailed medical metadata.
- **🔪 AR Dissection**: Full surgical simulation with webcam background integration.
- **🏆 Neuro-Assessment**: Gamified challenge mode with timed identification tasks.
- **🌐 Global Synapse**: Animated 3D neural network visualization for collaborative study.
- **📊 Real-time Vitals**: Live biometric simulation during AR procedures.

---

## 🚀 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 14, React 18, TypeScript, Three.js, R3F, Framer Motion |
| **Backend** | Python 3.10+, FastAPI, MediaPipe, OpenCV |
| **Styling** | Tailwind CSS, Cinematic Glassmorphism, Custom Shaders |
| **Transport** | WebSockets (30 FPS Low-latency push) |

---

## 🛠️ Installation & Setup

### 1. Backend (AI Inference Engine)
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate | Unix: source venv/bin/activate
pip install -r requirements.txt
python main.py
```
*Running on: `http://localhost:8000`*

### 2. Frontend (Holographic Interface)
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```
*Running on: `http://localhost:3000`*

---

## 🎯 SDG Alignment

### SDG 3: Good Health & Well-being
Provides high-quality surgical training tools to regions where physical cadavers are culturally, legally, or financially unavailable, directly improving the quality of future healthcare providers.

### SDG 4: Quality Education
Implements kinesthetic learning (learning by doing). Studies show that AR-based anatomy training improves information retention by **60%** compared to traditional textbooks.

---

## 📸 System Architecture

```mermaid
graph TD
    A[Webcam Feed] --> B[FastAPI Backend]
    B --> C[MediaPipe AI Inference]
    C --> D[Euclidean Gesture Mapping]
    D --> E[WebSocket Push 30fps]
    E --> F[Next.js Frontend]
    F --> G[Three.js AR Rendering]
    G --> H[User Interaction]
```

---

## 🗺️ Roadmap
- [x] Full 3D Human Model integration
- [x] Real-time vitals & medical UI
- [x] Difficulty-tiered challenge system
- [ ] Multi-user WebRTC synchronization
- [ ] DICOM medical imaging (MRI/CT) import
- [ ] Mobile WebXR support

---

*Built by Synapse Solutions for the 2026 Google Solution Challenge.*
