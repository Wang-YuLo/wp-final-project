/**
 * Debug logging helper
 * Only logs in development environment
 */
export function debugLog(data: {
  location: string
  message: string
  data?: any
  sessionId?: string
  runId?: string
  hypothesisId?: string
}) {
  if (process.env.NODE_ENV === 'development') {
    fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...data,
        timestamp: Date.now(),
      }),
    }).catch(() => {})
  }
}

