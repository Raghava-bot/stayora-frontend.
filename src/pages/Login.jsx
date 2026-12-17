import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import API_BASE_URL from '../api/api'

function Login({ setCurrentUser }) {

  const [formData, setFormData] = useState({
    username: "",
    password: ""
  })

  const [submitting, setSubmitting] = useState(false)

  const navigate = useNavigate()
  const { showToast } = useToast()

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })

  }

  const handleSubmit = async (e) => {

    e.preventDefault()

    if (submitting) return

    try {

      setSubmitting(true)

      const response = await fetch(
        `${API_BASE_URL}/login`,
        {
          method: "POST",
          headers: {
  "Content-Type": "application/json",
  Accept: "application/json"
},
          credentials: "include",
          body: JSON.stringify(formData)
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Login failed")
      }

      setFormData({
        username: "",
        password: ""
      })

      setCurrentUser(result.user)

      showToast("Login successful!", "success")

      navigate("/")

    } catch (error) {

      showToast(error.message, "error")

    } finally {

      setSubmitting(false)

    }

  }

  return (

    <div className="auth-container">

      <h1>Login</h1>

      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >

        <label>Username</label>

        <input
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          required
          disabled={submitting}
        />

        <label>Password</label>

        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
          disabled={submitting}
        />

        <button type="submit" disabled={submitting}>
          {submitting ? "Logging in..." : "Login"}
        </button>

      </form>

    </div>

  )

}

export default Login