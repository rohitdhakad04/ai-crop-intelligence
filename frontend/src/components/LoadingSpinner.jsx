// Shown while waiting for Flask API response — animated wheat icon + pulse dots
export default function LoadingSpinner() {
  return (
    <div className="card" style={{ textAlign:'center', padding:'56px 20px' }}>
      {/* Spinning wheat icon uses the spin keyframe defined in index.css */}
      <div style={{
        fontSize: 56,
        animation: 'spin 1.5s linear infinite',
        display: 'inline-block',
      }}>
        🌾
      </div>

      <p style={{
        color: 'var(--muted)',
        fontSize: 16,
        fontWeight: 600,
        margin: '16px 0 4px',
        fontFamily: 'var(--font-h)',
      }}>
        Finding the best crop for your farm...
      </p>
      <p style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 20 }}>
        Our AI is studying your soil, weather, water and budget
      </p>

      {/* Three staggered pulse dots give a visual "thinking" effect */}
      <div style={{ display:'flex', justifyContent:'center', gap:8 }}>
        {[0,1,2].map(i => (
          <div key={i} style={{
            width: 10, height: 10,
            borderRadius: '50%',
            background: 'var(--green)',
            animation: `pulse 1.2s ${i*0.2}s infinite`,
          }} />
        ))}
      </div>
    </div>
  )
}
