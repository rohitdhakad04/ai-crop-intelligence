import { useState } from 'react'

async function reverseGeocode(lat, lon) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
    { headers: { 'Accept-Language': 'en' } }
  )
  const data = await res.json()
  const a = data.address || {}
  const place = [
    a.village || a.town || a.city_district || a.suburb || a.city,
    a.county || a.state_district || a.district,
    a.state,
  ].filter(Boolean).slice(0, 2).join(', ')
  return place || data.display_name?.split(',').slice(0, 2).join(',').trim() || ''
}

const SOILS = [
  { value: 'Sandy',   label: 'Sandy — Light, dry soil' },
  { value: 'Loamy',   label: 'Loamy — Best all-round soil' },
  { value: 'Clay',    label: 'Clay — Heavy, holds water' },
  { value: 'Black',   label: 'Black — Rich in nutrients' },
  { value: 'Red',     label: 'Red — Mineral-rich soil' },
]

const WATERS = [
  { value: 'Low',    label: 'Low — Rain-fed only' },
  { value: 'Medium', label: 'Medium — Borewell or canal' },
  { value: 'High',   label: 'High — River or full irrigation' },
]

function Field({ label, hint, children }) {
  return (
    <div>
      <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {label}
      </label>
      {children}
      {hint && <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 5 }}>{hint}</div>}
    </div>
  )
}

function Slider({ label, hint, min, max, step = 1, value, onChange, format }) {
  const display = format ? format(value) : `${value}`
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {label}
        </span>
        <span className="num" style={{ color: 'var(--green)', fontWeight: 700, fontSize: 17 }}>
          {display}
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))} />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--border)', marginTop: 3 }}>
        <span className="num">{format ? format(min) : min}</span>
        <span className="num">{format ? format(max) : max}</span>
      </div>
      {hint && <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{hint}</div>}
    </div>
  )
}

export default function FarmForm({ onSubmit, loading }) {
  const [location,          setLocation]  = useState('')
  const [soilType,          setSoilType]  = useState('')
  const [landSize,          setLandSize]  = useState(5)
  const [temperature,       setTemp]      = useState(30)
  const [rainfall,          setRainfall]  = useState(800)
  const [humidity,          setHumidity]  = useState(65)
  const [budget,            setBudget]    = useState(50000)
  const [waterAvailability, setWater]     = useState('')
  const [error,             setError]     = useState('')
  const [locating,          setLocating]  = useState(false)

  const handleLocate = () => {
    if (!navigator.geolocation) return setError('Your browser does not support location access')
    setLocating(true)
    setError('')
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const place = await reverseGeocode(coords.latitude, coords.longitude)
          setLocation(place || `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`)
        } catch {
          setLocation(`${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`)
        } finally {
          setLocating(false)
        }
      },
      () => {
        setLocating(false)
        setError('Could not get your location. Please allow location access and try again.')
      },
      { timeout: 10000 }
    )
  }

  const handleSubmit = () => {
    if (!location.trim())   return setError('Please enter your village or district name')
    if (!soilType)          return setError('Please select the type of soil on your farm')
    if (landSize <= 0)      return setError('Please enter how many acres of land you have')
    if (!waterAvailability) return setError('Please select your water source')
    setError('')
    onSubmit({ location, soilType, landSize, temperature, rainfall, humidity, budget, waterAvailability })
  }

  return (
    <div className="card" style={{ padding: 28 }}>
      <h2 style={{ fontFamily: 'var(--font-h)', fontSize: 19, fontWeight: 800, marginBottom: 4 }}>
        🧑‍🌾 Tell Us About Your Farm
      </h2>
      <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 24 }}>
        Fill in the details below — our AI will find the best crop for your farm.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

        <Field label="📍 Your Village / District" hint={locating ? 'Detecting location...' : 'Or tap 📡 to auto-detect'}>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="input-base" type="text" value={location}
              onChange={e => setLocation(e.target.value)}
              placeholder="e.g. Pune, Nashik..."
              style={{ flex: 1 }} />
            <button type="button" onClick={handleLocate} disabled={locating}
              title="Detect my location"
              style={{
                flexShrink: 0, background: '#112240', border: '1.5px solid var(--border)',
                borderRadius: 8, color: 'var(--green)', fontSize: 18,
                padding: '0 13px', cursor: locating ? 'not-allowed' : 'pointer',
              }}>
              {locating ? '⏳' : '📡'}
            </button>
          </div>
        </Field>

        <Field label="🏔️ Soil Type" hint="Not sure? Ask your local Krishi Seva Kendra">
          <select className="input-base" value={soilType} onChange={e => setSoilType(e.target.value)}>
            <option value="">-- Select soil type --</option>
            {SOILS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </Field>

        <Field label="📐 Land Size (Acres)" hint="1 acre = 40 guntha">
          <input className="input-base" type="number" value={landSize}
            min="0.5" max="100" step="0.5"
            onChange={e => setLandSize(Number(e.target.value))} />
        </Field>

        <Field label="🚿 Water Availability" hint="Based on your main water source">
          <select className="input-base" value={waterAvailability} onChange={e => setWater(e.target.value)}>
            <option value="">-- Select water source --</option>
            {WATERS.map(w => <option key={w.value} value={w.value}>{w.label}</option>)}
          </select>
        </Field>

        <Slider label="🌡️ Temperature" hint="Average temp in your area"
          min={10} max={45} value={temperature} onChange={setTemp} format={v => `${v}°C`} />

        <Slider label="🌧️ Yearly Rainfall" hint="Annual rainfall in your district"
          min={200} max={2500} step={50} value={rainfall} onChange={setRainfall} format={v => `${v} mm`} />

        <Slider label="💧 Humidity"
          min={30} max={95} value={humidity} onChange={setHumidity} format={v => `${v}%`} />

        <Slider label="💰 Investment Budget" hint="Seeds, fertilizer, labour costs"
          min={5000} max={500000} step={5000} value={budget} onChange={setBudget}
          format={v => `₹${Number(v).toLocaleString('en-IN')}`} />

      </div>

      {error && (
        <div style={{
          color: 'var(--red)', background: 'rgba(248,113,113,0.08)',
          border: '1px solid rgba(248,113,113,0.3)',
          borderRadius: 8, padding: '10px 14px', fontSize: 13, marginBottom: 16,
        }}>
          ⚠️ {error}
        </div>
      )}

      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? '⏳ Finding best crop...' : '🌱 Find the Best Crop for My Farm'}
      </button>
    </div>
  )
}
