import axios from 'axios'

// In development: VITE_API_BASE is empty → Vite proxy forwards /api to localhost:5000
// In production:  VITE_API_BASE = https://your-backend.onrender.com
const BASE = (import.meta.env.VITE_API_BASE || '') + '/api'

export const getPrediction = async (formData) => {
  const { data } = await axios.post(`${BASE}/predict`, formData)
  return data
}

export const getHistory = async () => {
  const { data } = await axios.get(`${BASE}/history`)
  return data.predictions || []
}
