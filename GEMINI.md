# Synapse Solutions - Project Context

## Technical Architecture

### 1. Hand Tracking Pipeline
- **Engine**: Python + MediaPipe Hands (`backend/main.py`)
- **Transport**: Low-latency WebSockets (`/ws/hands`)
- **Gesture Logic**: 
  - `Pinch`: Euclidean distance between thumb and index tips.
  - `Grab`: Proximity between thumb and middle finger.
  - `Point`: Index extended, middle folded.
- **Coordinate Mapping**:
  - Raw MediaPipe (0 to 1) → Three.js NDC (-1 to 1).
  - Y-axis inverted between CV space and 3D space.

### 2. Frontend Infrastructure
- **Framework**: Next.js 14 (App Router)
- **3D**: React Three Fiber + Drei
- **Visuals**: Framer Motion for UI, Custom Cinematic Dark CSS (`globals.css`)
- **State**: Centralized `useHandTracking` hook with auto-reconnection.

### 3. Key Components
- `AtlasMode`: Interactive anatomical identification.
- `SimulateMode`: AR-integrated surgical simulation.
- `ChallengeMode`: Tiered difficulty quiz engine.
- `NetworkMode`: Animated neural network background.
- `ErrorBoundary`: WebGL context loss protection.

## Engineering Standards
- **Strict Typing**: All components use TypeScript interfaces.
- **Cleanup**: Three.js renderers are disposed of on unmount.
- **Visuals**: Glassmorphism and high-contrast medical UI.

## Context for Future AI
- All 3D organs are defined in `frontend/lib/anatomyData.ts`.
- The human body model is preloaded in `frontend/components/SceneElements.tsx`.
- WebSocket URL defaults to `localhost:8000` but is configurable.
