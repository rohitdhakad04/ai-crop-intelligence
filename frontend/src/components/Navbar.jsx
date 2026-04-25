// Top navigation bar — sticky, glassmorphism effect with brand colors
export default function Navbar() {
  return (
    <nav style={{
      background: 'rgba(15,32,64,0.95)',
      borderBottom: '1px solid rgba(34,197,94,0.15)',
      padding: '0 24px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backdropFilter: 'blur(12px)',
    }}>
      <div style={{
        maxWidth: 1000,
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 62,
      }}>
        {/* Logo and title */}
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:28 }}>🌾</span>
          <div>
            <div style={{ fontFamily:'var(--font-h)', fontWeight:900, fontSize:18, color:'var(--green)' }}>
              AI Crop Intelligence
            </div>
            <div style={{ fontSize:10, color:'var(--muted)', letterSpacing:1 }}>
              POWERED BY MACHINE LEARNING
            </div>
          </div>
        </div>

        <span style={{ fontSize:12, color:'var(--muted)' }}>
          🌱 Helping farmers grow smarter
        </span>
      </div>
    </nav>
  )
}
