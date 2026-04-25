import { useState } from 'react'
import Navbar from './components/Navbar'
import FarmForm from './components/FarmForm'
import ResultDashboard from './components/ResultDashboard'
import LoadingSpinner from './components/LoadingSpinner'
import { getPrediction, getHistory } from './services/api'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'

const CHART_COLORS = ['var(--green)', 'var(--blue)', 'var(--amber)']

export default function App() {
  const [result,      setResult]      = useState(null)
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState('')
  const [history,     setHistory]     = useState([])
  const [showHistory, setShowHistory] = useState(false)

  const handleSubmit = async (formData) => {
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const data = await getPrediction(formData)
      setResult(data)
    } catch (e) {
      setError(e.response?.data?.error || 'Something went wrong. Please make sure the server is running and try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleHistory = async () => {
    if (showHistory) { setShowHistory(false); return }
    try {
      setHistory(await getHistory())
      setShowHistory(true)
    } catch {
      setError('Could not load history')
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '28px 20px' }}>

        {/* Hero tagline */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <h1 style={{
            fontFamily: 'var(--font-h)', fontSize: 28, fontWeight: 900,
            color: 'var(--green)', marginBottom: 8,
          }}>
            Which Crop Should I Grow This Season?
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 14, maxWidth: 520, margin: '0 auto' }}>
            Enter your farm details below. Our AI will tell you the best crop to grow, how much you will harvest, and how much you can earn.
          </p>
        </div>

        <FarmForm onSubmit={handleSubmit} loading={loading} />

        {/* API-level error */}
        {error && (
          <div style={{
            marginTop: 16, color: 'var(--red)',
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 10, padding: '12px 16px', fontSize: 13,
          }}>
            {error}
          </div>
        )}

        {loading && <div style={{ marginTop: 20 }}><LoadingSpinner /></div>}

        {result && !loading && (
          <div style={{ marginTop: 20 }}>
            <ResultDashboard result={result} />

            {/* Top-3 horizontal bar chart */}
            {result.top3?.length > 0 && (
              <div className="card" style={{ marginTop: 14, padding: '20px 24px' }}>
                <h3 style={{
                  fontFamily: 'var(--font-h)', fontSize: 15, fontWeight: 800,
                  marginBottom: 16, color: 'var(--text)',
                }}>
                  🏆 Top 3 Crops Suitable for Your Farm
                </h3>
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={result.top3} layout="vertical" margin={{ left: 20, right: 40 }}>
                    <XAxis
                      type="number" domain={[0, 100]}
                      tickFormatter={v => `${v}%`}
                      tick={{ fill: 'var(--muted)', fontSize: 12, fontFamily: 'Roboto Mono, monospace' }}
                    />
                    <YAxis
                      type="category" dataKey="crop" width={84}
                      tick={{ fill: 'var(--text)', fontSize: 13, fontWeight: 700 }}
                    />
                    <Tooltip
                      formatter={v => [`${v}%`, 'Confidence']}
                      contentStyle={{
                        background: 'var(--bg2)', border: '1px solid var(--border)',
                        borderRadius: 8, fontSize: 13,
                      }}
                    />
                    <Bar dataKey="confidence" radius={[0, 6, 6, 0]}>
                      {result.top3.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}

        {/* History toggle */}
        <div style={{ marginTop: 28, textAlign: 'center' }}>
          <button
            onClick={handleHistory}
            style={{
              background: 'transparent',
              border: '1px solid var(--border)',
              color: 'var(--muted)',
              borderRadius: 10, padding: '8px 22px',
              cursor: 'pointer', fontSize: 13,
              fontFamily: 'var(--font-b)',
              transition: 'border-color 0.2s, color 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--green)'; e.currentTarget.style.color = 'var(--green)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--muted)' }}
          >
            {showHistory ? '▲ Hide Past Results' : '📋 View My Past Results'}
          </button>
        </div>

        {showHistory && (
          <div className="card animate-up" style={{ marginTop: 14, padding: 20 }}>
            <h3 style={{ fontFamily: 'var(--font-h)', fontSize: 15, fontWeight: 800, marginBottom: 14 }}>
              📋 Your Past Predictions
            </h3>
            {history.length === 0 ? (
              <p style={{ color: 'var(--muted)', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>
                No past results yet. Fill the form above and click "Find the Best Crop" to get started!
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, color: 'var(--text)' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--muted)' }}>
                      {['Location', 'Best Crop', 'Harvest/Acre', 'Earnings', 'Risk', 'Date'].map(h => (
                        <th key={h} style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {history.map(r => (
                      <tr key={r.id} style={{ borderBottom: '1px solid rgba(34,197,94,0.07)' }}>
                        <td style={{ padding: '8px 10px' }}>{r.location}</td>
                        <td style={{ padding: '8px 10px', color: 'var(--green)', fontWeight: 700 }}>{r.predicted_crop}</td>
                        <td style={{ padding: '8px 10px', fontFamily: 'var(--font-num)', fontWeight: 600 }}>{r.predicted_yield?.toFixed(1)} qtl</td>
                        <td style={{ padding: '8px 10px', color: 'var(--amber)', fontFamily: 'var(--font-num)', fontWeight: 600 }}>
                          ₹{r.estimated_profit?.toLocaleString('en-IN')}
                        </td>
                        <td style={{
                          padding: '8px 10px',
                          color: r.risk_level === 'Low' ? 'var(--green)'
                               : r.risk_level === 'High' ? 'var(--red)'
                               : 'var(--amber)',
                          fontWeight: 600,
                        }}>
                          {r.risk_level}
                        </td>
                        <td style={{ padding: '8px 10px', color: 'var(--muted)', fontFamily: 'var(--font-num)', fontSize: 12 }}>
                          {r.timestamp?.slice(0, 10)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
