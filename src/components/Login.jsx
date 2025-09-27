"use client"

import { useState } from "react"
import axios from "axios"

const API_URL = "http://localhost:5000"

function Login({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const endpoint = isLogin ? "/api/login" : "/api/register"
      const payload = isLogin ? { email: formData.email, password: formData.password } : formData

      const response = await axios.post(`${API_URL}${endpoint}`, payload)

      onLogin(response.data.user, response.data.token)
    } catch (err) {
      setError(err.response?.data?.message || "Error del servidor")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h1 className="title">Trivia Multiplayer</h1>

      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <div className="form-group">
            <label className="label">Nombre de usuario</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="input"
              required
            />
          </div>
        )}

        <div className="form-group">
          <label className="label">Email</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange} className="input" required />
        </div>

        <div className="form-group">
          <label className="label">Contraseña</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="input"
            required
          />
        </div>

        <button type="submit" className="button" disabled={loading}>
          {loading ? "Cargando..." : isLogin ? "Iniciar Sesión" : "Registrarse"}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      <div style={{ textAlign: "center", marginTop: "20px" }}>
        <button
          type="button"
          onClick={() => setIsLogin(!isLogin)}
          style={{ background: "none", border: "none", color: "#667eea", cursor: "pointer" }}
        >
          {isLogin ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Inicia sesión"}
        </button>
      </div>
    </div>
  )
}

export default Login
