import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import API_BASE_URL from '../api/api'

function Navbar({ currentUser, setCurrentUser }) {

  const navigate = useNavigate()
  const { showToast } = useToast()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {

    if (loggingOut) return

    try {
      setLoggingOut(true)

      const response = await fetch(
        `${API_BASE_URL}/logout`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json"
          }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Logout failed")
      }

      setCurrentUser(null)

      showToast(result.message || "Logged out successfully!", "success")

      navigate("/login")

    } catch (error) {
      showToast(error.message, "error")
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <nav className="navbar">

      <Link to="/" className="navbar-brand">
        Stayora
      </Link>

      <div className="navbar-links">

        <Link to="/">
          Home
        </Link>

        {currentUser ? (
          <>

            <Link to="/listings/new">
              Create Listing
            </Link>

            <Link to="/my-bookings">
              My Bookings
            </Link>

            <Link to="/my-payments">
              My Payments
            </Link>

            <Link to="/owner/bookings">
              Owner Dashboard
            </Link>

            <Link to="/my-listings">
              My Listings
            </Link>

            <span>
              Welcome, {currentUser.username}
            </span>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>

          </>
        ) : (
          <>

            <Link to="/login">
              Login
            </Link>

            <Link to="/signup">
              Signup
            </Link>

          </>
        )}

      </div>

    </nav>
  )
}

export default Navbar