// src/services/backend.js
const API_BASE_URL = "https://api.apuntatealpaseo.com.co"
const API_BASE_URL_DEV = "http://localhost:8000"

const getApiUrl = () => {
  return process.env.NODE_ENV === 'production' ? API_BASE_URL : API_BASE_URL_DEV
}

// src/services/backend.js
export const syncUserWithBackend = async (user) => {
  if (!user) return null
  const token = await user.getIdToken() // 🔐 pedir token real de Firebase

  const response = await fetch(`${API_BASE_URL}/api/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      email: user.email,
      name: user.displayName || user.email.split('@')[0]
    })
  })

  if (!response.ok) throw new Error('Failed to sync user with backend')
  return await response.json()
}


export const getUserProfile = async () => {
  const response = await fetch(`${API_BASE_URL}/api/users/me`, {
    headers: { 'Authorization': `Bearer ${await getCurrentUserToken()}` }
  })
  if (!response.ok) throw new Error('Failed to fetch user profile')
  const data = await response.json()
  return {
    ...data,
    displayName: data.name  // 🔑 normalización aquí
  }
}

export const updateUserProfile = async (userData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/users/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await getCurrentUserToken()}`
      },
      body: JSON.stringify(userData)
    })

    if (!response.ok) {
      throw new Error('Failed to update user profile')
    }

    return await response.json()
  } catch (error) {
    console.error('Error updating user profile:', error)
    throw error
  }
}


export const isUserAdmin = async (uid) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/users/${uid}/is-admin`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await getCurrentUserToken()}`
      }
    })

    if (!response.ok) {
      return false
    }

    const data = await response.json()
    return data.isAdmin || false
  } catch (error) {
    console.error('Error checking admin status:', error)
    return false
  }
}

// Helper function to get the current user's ID token
const getCurrentUserToken = async () => {
  const { auth } = await import('./firebase')
  return auth.currentUser ? auth.currentUser.getIdToken(true) : null // 🔑 fuerza refresh
}