import axios from 'axios'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 180_000,
})

export const satelliteProcess = (file) => {
  const fd = new FormData()
  fd.append('image', file)
  return http.post('/api/satellite/process', fd).then(r => r.data)
}

export const thermalProcess = (file) => {
  const fd = new FormData()
  fd.append('image', file)
  return http.post('/api/thermal/process', fd).then(r => r.data)
}

export const fetchHistory = (params = {}) =>
  http.get('/api/history', { params }).then(r => r.data)

export const deleteRecord = (id) =>
  http.delete(`/api/history/${id}`).then(r => r.data)

export const fetchStats = () =>
  http.get('/api/history/stats').then(r => r.data)

export default http
