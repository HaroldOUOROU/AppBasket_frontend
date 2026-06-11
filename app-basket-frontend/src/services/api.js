const BASE_URL = '/api'

async function request(url, options = {}) {
  const token = localStorage.getItem('access_token')
  const headers = { ...options.headers }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${BASE_URL}${url}`, { ...options, headers })

  if (res.status === 401) {
    const refreshed = await refreshToken()
    if (refreshed) {
      headers['Authorization'] = `Bearer ${localStorage.getItem('access_token')}`
      const retry = await fetch(`${BASE_URL}${url}`, { ...options, headers })
      if (!retry.ok) throw new Error(`Erreur ${retry.status}`)
      return retry.status === 204 ? null : retry.json()
    }
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    window.dispatchEvent(new Event('auth:logout'))
    throw new Error('Session expirée')
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw Object.assign(new Error(data.detail || `Erreur ${res.status}`), { status: res.status, data })
  }

  return res.status === 204 ? null : res.json()
}

async function refreshToken() {
  const refresh = localStorage.getItem('refresh_token')
  if (!refresh) return false
  try {
    const res = await fetch(`${BASE_URL}/auth/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    })
    if (!res.ok) return false
    const data = await res.json()
    localStorage.setItem('access_token', data.access)
    return true
  } catch {
    return false
  }
}

function buildQuery(params = {}) {
  const q = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
  ).toString()
  return q ? `?${q}` : ''
}

export const authApi = {
  login: (credentials) =>
    request('/auth/login/', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (data) =>
    request('/auth/register/', { method: 'POST', body: JSON.stringify(data) }),
  registerCoach: (data) =>
    request('/auth/register/coach/', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/auth/me/'),
  coachProfile: () => request('/auth/coach/profile/'),
  updateCoachProfile: (data) =>
    request('/auth/coach/profile/', { method: 'PUT', body: data instanceof FormData ? data : JSON.stringify(data) }),
  // data = { new_password, confirm_new_password }
  changePassword: (data) =>
    request('/auth/change-password/', { method: 'PUT', body: JSON.stringify(data) }),
  forgotPassword: (email) =>
    request('/auth/forgot-password/', { method: 'POST', body: JSON.stringify({ email }) }),
}

export const clubsApi = {
  list: (params) => request(`/clubs/${buildQuery(params)}`),
  detail: (id) => request(`/clubs/${id}/`),
  update: (id, data) =>
    request(`/clubs/${id}/update/`, { method: 'PATCH', body: data instanceof FormData ? data : JSON.stringify(data) }),
  subscribe: (id) => request(`/clubs/${id}/subscribe/`, { method: 'POST' }),
  unsubscribe: (id) => request(`/clubs/${id}/subscribe/`, { method: 'DELETE' }),
  mySubscriptions: () => request('/clubs/mes-abonnements/'),
  staff: (clubId) => request(`/clubs/${clubId}/staff/`),
  addStaff: (clubId, data) =>
    request(`/clubs/${clubId}/staff/`, { method: 'POST', body: data instanceof FormData ? data : JSON.stringify(data) }),
  updateStaff: (pk, data) =>
    request(`/clubs/staff/${pk}/`, { method: 'PATCH', body: data instanceof FormData ? data : JSON.stringify(data) }),
  deleteStaff: (pk) => request(`/clubs/staff/${pk}/`, { method: 'DELETE' }),

  effectif: (clubId) => request(`/clubs/${clubId}/effectif/`),
  updateEffectif: (clubId, data) =>
    request(`/clubs/${clubId}/effectif/update/`, { method: 'PUT', body: JSON.stringify(data) }),

  palmares: (clubId) => request(`/clubs/${clubId}/palmares/`),
  addPalmares: (clubId, data) =>
    request(`/clubs/${clubId}/palmares/`, { method: 'POST', body: JSON.stringify(data) }),
  updatePalmares: (pk, data) =>
    request(`/clubs/palmares/${pk}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  deletePalmares: (pk) => request(`/clubs/palmares/${pk}/`, { method: 'DELETE' }),

  medias: (clubId, params) => request(`/clubs/${clubId}/medias/${buildQuery(params)}`),
  addMedia: (clubId, data) =>
    request(`/clubs/${clubId}/medias/`, { method: 'POST', body: data instanceof FormData ? data : JSON.stringify(data) }),
  deleteMedia: (pk) => request(`/clubs/medias/${pk}/`, { method: 'DELETE' }),

  joueursPhares: (clubId) => request(`/clubs/${clubId}/joueurs-phares/`),
  addJoueurPhare: (clubId, data) =>
    request(`/clubs/${clubId}/joueurs-phares/`, { method: 'POST', body: data instanceof FormData ? data : JSON.stringify(data) }),
  updateJoueurPhare: (pk, data) =>
    request(`/clubs/joueurs-phares/${pk}/`, { method: 'PATCH', body: data instanceof FormData ? data : JSON.stringify(data) }),
  deleteJoueurPhare: (pk) => request(`/clubs/joueurs-phares/${pk}/`, { method: 'DELETE' }),

  addAccomplissement: (joueurId, data) =>
    request(`/clubs/joueurs-phares/${joueurId}/accomplissements/`, { method: 'POST', body: JSON.stringify(data) }),
  deleteAccomplissement: (pk) => request(`/clubs/accomplissements/${pk}/`, { method: 'DELETE' }),
}

export const publicationsApi = {
  list: (params) => request(`/publications/${buildQuery(params)}`),
  detail: (id) => request(`/publications/${id}/`),
  byClub: (clubId) => request(`/publications/club/${clubId}/`),
  mesByPublications: () => request('/publications/mes-publications/'),
  create: (data) =>
    request('/publications/create/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) =>
    request(`/publications/${id}/edit/`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/publications/${id}/edit/`, { method: 'DELETE' }),
  toggleLike: (id) => request(`/publications/${id}/like/`, { method: 'POST' }),
  comments: (id) => request(`/publications/${id}/comments/`),
  addComment: (id, content) =>
    request(`/publications/${id}/comments/`, { method: 'POST', body: JSON.stringify({ content }) }),
}

export const notificationsApi = {
  list: () => request('/notifications/'),
  unreadCount: () => request('/notifications/unread-count/'),
  markRead: (id) => request(`/notifications/${id}/lire/`, { method: 'POST' }),
  markAllRead: () => request('/notifications/tout-lire/', { method: 'POST' }),
}

export const adminApi = {
  stats: () => request('/admin-panel/stats/'),
  allCoaches: (params) => request(`/admin-panel/coaches/${buildQuery(params)}`),
  creerCoach: (data) =>
    request('/admin-panel/coaches/creer/', { method: 'POST', body: JSON.stringify(data) }),
  pendingCoaches: () => request('/admin-panel/coaches/pending/'),
  approveCoach: (id) => request(`/admin-panel/coaches/${id}/approve/`, { method: 'POST' }),
  rejectCoach: (id, motif) =>
    request(`/admin-panel/coaches/${id}/reject/`, { method: 'POST', body: JSON.stringify({ motif }) }),
  assignClub: (coachId, clubId) =>
    request(`/admin-panel/coaches/${coachId}/assign-club/`, { method: 'POST', body: JSON.stringify({ club_id: clubId }) }),
  users: (params) => request(`/admin-panel/users/${buildQuery(params)}`),
  toggleUserStatus: (id) => request(`/admin-panel/users/${id}/toggle-status/`, { method: 'POST' }),
  changeUserRole: (id, role) =>
    request(`/admin-panel/users/${id}/change-role/`, { method: 'POST', body: JSON.stringify({ role }) }),
  clubs: () => request('/admin-panel/clubs/'),
  auditLogs: () => request('/admin-panel/audit-logs/'),

  // Modération publications
  pendingPublications: () => request('/admin-panel/publications/pending/'),
  approvePublication: (id) => request(`/admin-panel/publications/${id}/approve/`, { method: 'POST' }),
  refusePublication: (id, motif) =>
    request(`/admin-panel/publications/${id}/refuse/`, { method: 'POST', body: JSON.stringify({ motif }) }),
}
