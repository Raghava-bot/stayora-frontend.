import { useState } from 'react'
import { useToast } from '../context/ToastContext'
import API_BASE_URL from '../api/api'

function Signup({ setCurrentUser }) {

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: ""
  })

  const [submitting, setSubmitting] = useState(false)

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
        `${API_BASE_URL}/signup`,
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
        throw new Error(result.message || "Signup failed")
      }

      setFormData({
        username: "",
        email: "",
        password: ""
      })

      showToast(result.message || "Account created successfully!", "success")

    } catch (error) {

      showToast(error.message, "error")

    } finally {

      setSubmitting(false)

    }

  }

  return (

    <div className="auth-container">

      <h1>Sign Up</h1>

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

        <label>Email</label>

        <input
          type="email"
          name="email"
          value={formData.email}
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
          {submitting ? "Creating Account..." : "Sign Up"}
        </button>

      </form>

    </div>

  )

}

export default Signup