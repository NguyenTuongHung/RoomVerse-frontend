import { useState } from 'react'
import { ApiError, apiRequest } from './lib/api-client'
import type { HealthStatus } from './types/api'

type ConnectionState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ok'; data: HealthStatus }
  | { status: 'error'; message: string; code: string }

function App() {
  const [state, setState] = useState<ConnectionState>({ status: 'idle' })

  async function checkBackendHealth() {
    setState({ status: 'loading' })
    try {
      const data = await apiRequest<HealthStatus>('/health')
      setState({ status: 'ok', data })
    } catch (error) {
      if (error instanceof ApiError) {
        setState({ status: 'error', message: error.message, code: error.code })
        return
      }
      const message =
        error instanceof Error ? error.message : 'Lỗi không xác định'
      setState({ status: 'error', message, code: 'CLIENT_ERROR' })
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-slate-100">
      <section className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <p className="text-xs font-semibold tracking-widest text-indigo-400 uppercase">
          Project Skeleton
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white">
          React + TypeScript + Vite + Tailwind v4
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          Bộ khung giao diện đã sẵn sàng. Nhấn nút bên dưới để kiểm tra kết nối
          tới endpoint <code className="text-slate-200">GET /api/v1/health</code>{' '}
          của Backend Spring Boot.
        </p>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={checkBackendHealth}
            disabled={state.status === 'loading'}
            className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {state.status === 'loading' ? 'Đang kiểm tra...' : 'Kiểm tra Backend'}
          </button>
        </div>

        {state.status === 'ok' && (
          <div className="mt-6 rounded-lg border border-emerald-500/40 bg-emerald-950/50 p-4 text-sm text-emerald-200">
            <p className="font-semibold">Kết nối thành công</p>
            <p className="mt-1">
              service: <code>{state.data.service}</code> · status:{' '}
              <code>{state.data.status}</code>
            </p>
          </div>
        )}

        {state.status === 'error' && (
          <div className="mt-6 rounded-lg border border-rose-500/40 bg-rose-950/50 p-4 text-sm text-rose-200">
            <p className="font-semibold">Không thể kết nối ({state.code})</p>
            <p className="mt-1">{state.message}</p>
          </div>
        )}
      </section>
    </main>
  )
}

export default App
