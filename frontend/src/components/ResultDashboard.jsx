export default function ResultDashboard({ result }) {
  if (!result) return null

  const riskColor = result.risk === 'Low' ? 'var(--green)'
                  : result.risk === 'Medium' ? 'var(--amber)'
                  : 'var(--red)'

  const riskMsg = result.risk === 'Low'    ? '✅ Safe to proceed'
                : result.risk === 'Medium' ? '⚠️ Take extra care with irrigation & pests'
                :                           '🔴 Consult your agriculture officer first'

  return (
    <div className="animate-up">

      {/* Recommendation banner */}
      <div style={{
        background: '#0a2a14',
        border: '1px solid var(--green-d)',
        borderRadius: 12,
        padding: '16px 20px',
        marginBottom: 14,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
      }}>
        <span style={{ fontSize: 36 }}>🌾</span>
        <div>
          <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 3 }}>
            AI Recommendation
          </div>
          <div style={{ fontFamily: 'var(--font-h)', fontWeight: 900, fontSize: 22, color: 'var(--green)' }}>
            Grow {result.crop} this season
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>
            Based on your soil, weather, water and budget
          </div>
        </div>
        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 2 }}>AI Confidence</div>
          <div className="num" style={{ fontSize: 28, fontWeight: 700, color: 'var(--green)' }}>
            {result.confidence}%
          </div>
        </div>
      </div>

      {/* 3 metric cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 12 }}>

        <div className="card" style={{ padding: '18px 16px' }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>
            📦 Expected Harvest
          </div>
          <div className="num" style={{ fontSize: 30, fontWeight: 700, color: 'var(--blue)', lineHeight: 1 }}>
            {result.yieldPerAcre}
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>quintals / acre</div>
          <hr className="divider" />
          <div style={{ fontSize: 12, color: 'var(--text)' }}>
            Total: <span className="num" style={{ fontWeight: 700 }}>{result.totalYield} qtl</span>
          </div>
        </div>

        <div className="card" style={{ padding: '18px 16px' }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>
            💰 Estimated Earnings
          </div>
          <div className="num" style={{ fontSize: 26, fontWeight: 700, color: 'var(--amber)', lineHeight: 1 }}>
            ₹{result.profit.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>total profit</div>
          <hr className="divider" />
          <div style={{ fontSize: 12, color: 'var(--text)' }}>
            Rate: <span className="num" style={{ fontWeight: 700 }}>₹{result.marketPrice.toLocaleString('en-IN')}/qtl</span>
          </div>
        </div>

        <div className="card" style={{ padding: '18px 16px' }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>
            🛡️ Farming Risk
          </div>
          <div className="num" style={{ fontSize: 30, fontWeight: 700, color: riskColor, lineHeight: 1 }}>
            {result.risk}
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>risk level</div>
          <hr className="divider" />
          <div style={{ fontSize: 12, color: 'var(--text)' }}>{riskMsg}</div>
        </div>

      </div>

      {/* Calendar */}
      <div className="card" style={{ padding: '14px 18px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <span style={{ fontSize: 22, marginTop: 2 }}>🗓️</span>
        <div>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>
            Sowing &amp; Harvest Calendar
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--green)' }}>{result.calendar}</div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
            Adjust slightly based on your local monsoon arrival
          </div>
        </div>
      </div>

    </div>
  )
}
