import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token && user) {
      authApi
        .me()
        .then((r) => {
          setUser(r.data)
          localStorage.setItem('user', JSON.stringify(r.data))
        })
        .catch(() => logout(false))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
    // eslint-disable-next-line
  }, [])

  const login = async (email, password) => {
    const { data } = await authApi.login({ email, password })
    localStorage.setItem('token', data.access_token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
    toast.success(`Welcome back, ${data.user.full_name.split(' ')[0]}!`)
    redirectByRole(data.user.role)
    return data.user
  }

  const signup = async (payload) => {
    const { data } = await authApi.signup(payload)
    localStorage.setItem('token', data.access_token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
    toast.success('Account created successfully!')
    redirectByRole(data.user.role)
    return data.user
  }

  const logout = (redirect = true) => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    if (redirect) {
      toast.success('Logged out')
      navigate('/login')
    }
  }

  const updateProfile = async (updates) => {
    const { data } = await authApi.updateMe(updates)
    setUser(data)
    localStorage.setItem('user', JSON.stringify(data))
    return data
  }

  const redirectByRole = (role) => {
    if (role === 'admin') navigate('/admin')
    else if (role === 'doctor') navigate('/doctor')
    else navigate('/patient')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
