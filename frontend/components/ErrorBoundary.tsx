// Copyright © 2026 Synapse Solutions. All Rights Reserved.
'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface Props {
  children?: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo)
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback

      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-10 text-center glass rounded-2xl border border-red-500/20 m-6">
          <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20">
            <AlertTriangle size={32} className="text-red-500" />
          </div>
          <h2 className="font-display font-bold text-2xl text-white mb-2">Module Collision Detected</h2>
          <p className="text-white/40 text-sm mb-8 max-w-xs mx-auto">
            A runtime error occurred in this visualization module. This is usually due to WebGL context loss.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="btn-primary flex items-center gap-2"
          >
            <RefreshCw size={14} /> Re-initialize System
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
