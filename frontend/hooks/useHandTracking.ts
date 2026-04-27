// Copyright © 2026 Synapse Solutions. All Rights Reserved.
'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

export interface HandData {
  id:             number
  label:          'Left' | 'Right'
  score:          number  // Confidence score 0-1
  gesture:        'open' | 'pinch' | 'grab' | 'point'
  pinch:          boolean
  pinch_distance: number
  x:              number  // NDC -1…1
  y:              number  // NDC -1…1
  z:              number  // 0…1
  raw: {
    thumb:  { x: number; y: number; z: number }
    index:  { x: number; y: number; z: number }
    wrist:  { x: number; y: number }
  }
}

export interface HandsPayload {
  detected:  boolean
  timestamp: number
  hands:     HandData[]
  primary:   HandData | null
}

interface UseHandTrackingOptions {
  url?:         string
  enabled?:     boolean
  onPinch?:     (hand: HandData) => void
  onRelease?:   (hand: HandData) => void
}

export function useHandTracking({
  url     = 'ws://localhost:8000/ws/hands',
  enabled = true,
  onPinch,
  onRelease,
}: UseHandTrackingOptions = {}) {
  const [data,      setData]      = useState<HandsPayload | null>(null)
  const [connected, setConnected] = useState(false)
  const [error,     setError]     = useState<string | null>(null)

  const wsRef          = useRef<WebSocket | null>(null)
  const prevPinchRef   = useRef<boolean>(false)
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const connect = useCallback(() => {
    if (!enabled) return

    try {
      const ws     = new WebSocket(url)
      wsRef.current = ws

      ws.onopen = () => {
        setConnected(true)
        setError(null)
        console.log('[Synapse WS] Connected')
      }

      ws.onmessage = (evt) => {
        try {
          const payload: HandsPayload = JSON.parse(evt.data)
          setData(payload)

          const primary   = payload.primary
          const isPinching = primary?.pinch ?? false

          if (isPinching && !prevPinchRef.current && primary && onPinch) {
            onPinch(primary)
          }
          if (!isPinching && prevPinchRef.current && primary && onRelease) {
            onRelease(primary)
          }
          prevPinchRef.current = isPinching
        } catch (e) {
          console.warn('[Synapse WS] Parse error', e)
        }
      }

      ws.onerror = () => {
        setError('WebSocket error — is the Python backend running?')
      }

      ws.onclose = () => {
        setConnected(false)
        console.log('[Synapse WS] Disconnected — reconnecting in 2s')
        reconnectTimer.current = setTimeout(connect, 2000)
      }
    } catch (e) {
      setError('Failed to create WebSocket')
    }
  }, [url, enabled, onPinch, onRelease])

  useEffect(() => {
    if (enabled) connect()
    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [enabled, connect])

  return { data, connected, error }
}
