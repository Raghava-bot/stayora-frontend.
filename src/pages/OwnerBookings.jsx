import { useEffect, useState } from 'react'
import { useToast } from '../context/ToastContext'
import API_BASE_URL from '../api/api'

function OwnerBookings() {

  const { showToast } = useToast()

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [filter, setFilter] = useState("All")

  const fetchBookings = async () => {
    try {

      const response = await fetch(
        `${API_BASE_URL}/bookings/owner`,
        {
          credentials: "include",
          headers: {
            Accept: "application/json"
          }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch bookings")
      }

      setBookings(result.data || result.bookings || [])

    } catch (error) {
      showToast(error.message, "error")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  const handleStatusUpdate = async (bookingId, status) => {

    try {

      setUpdatingId(bookingId)

      const response = await fetch(
        `${API_BASE_URL}/bookings/${bookingId}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({ status })
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Failed to update booking")
      }

      showToast(
        result.message || `Booking ${status.toLowerCase()} successfully`,
        "success"
      )

      await fetchBookings()

    } catch (error) {

      showToast(error.message, "error")

    } finally {
      setUpdatingId(null)
    }

  }

  const totalBookings = bookings.length

  const pendingBookings = bookings.filter(
    booking => booking.status === "Pending"
  ).length

  const approvedBookings = bookings.filter(
    booking => booking.status === "Approved"
  ).length

  const confirmedBookings = bookings.filter(
    booking => booking.status === "Confirmed"
  ).length

  const rejectedBookings = bookings.filter(
    booking => booking.status === "Rejected"
  ).length

  const filteredBookings = bookings.filter(
    booking => filter === "All" || booking.status === filter
  )

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading owner dashboard...</p>
      </div>
    )
  }

  return (

    <div className="owner-dashboard">

      <div className="owner-dashboard-header">
        <h1>Owner Dashboard</h1>
        <p>Manage your property booking requests.</p>
      </div>

      {/* Statistics */}

      <div className="owner-stats">

        <div className="owner-stat-card">
          <h3>Total Bookings</h3>
          <p>{totalBookings}</p>
        </div>

        <div className="owner-stat-card pending-stat">
          <h3>Pending</h3>
          <p>{pendingBookings}</p>
        </div>

        <div className="owner-stat-card approved-stat">
          <h3>Approved</h3>
          <p>{approvedBookings}</p>
        </div>

        <div className="owner-stat-card confirmed-stat">
          <h3>Confirmed</h3>
          <p>{confirmedBookings}</p>
        </div>

        <div className="owner-stat-card rejected-stat">
          <h3>Rejected</h3>
          <p>{rejectedBookings}</p>
        </div>

      </div>

      {/* Booking Management */}

      <div className="owner-bookings-section">

        <h2>Booking Management</h2>

        <div className="booking-filters">

          {["All", "Pending", "Approved", "Confirmed", "Rejected"].map(
            status => (

              <button
                key={status}
                className={filter === status ? "active" : ""}
                onClick={() => setFilter(status)}
              >
                {status}
              </button>

            )
          )}

        </div>

        {filteredBookings.length === 0 ? (

          <div className="empty-bookings">
            <h3>No bookings found</h3>
            <p>There are no bookings in this category.</p>
          </div>

        ) : (

          <div className="bookings-grid">

            {filteredBookings.map(booking => (

              <div className="booking-card" key={booking._id}>

                <h2>
                  {booking.listing?.title || "Property unavailable"}
                </h2>

                <p>
                  <strong>Guest:</strong>{" "}
                  {booking.guest?.username || "Guest"}
                </p>

                <p>
                  <strong>Email:</strong>{" "}
                  {booking.guest?.email || "Unavailable"}
                </p>

                <p>
                  <strong>Check-in:</strong>{" "}
                  {new Date(booking.checkIn).toLocaleDateString("en-IN")}
                </p>

                <p>
                  <strong>Check-out:</strong>{" "}
                  {new Date(booking.checkOut).toLocaleDateString("en-IN")}
                </p>

                <p>
                  <strong>Guests:</strong> {booking.guests}
                </p>

                <p>
                  <strong>Nights:</strong> {booking.nights}
                </p>

                <p>
                  <strong>Total:</strong> ₹{booking.totalPrice}
                </p>

                <p>
                  <strong>Payment:</strong>{" "}
                  {booking.paymentStatus || "Not Started"}
                </p>

                <p>
                  <strong>Status:</strong>{" "}
                  <span className={`booking-status ${booking.status?.toLowerCase()}`}>
                    {booking.status}
                  </span>
                </p>

                {booking.status === "Pending" && (

                  <div className="booking-actions">

                    <button
                      onClick={() => handleStatusUpdate(booking._id, "Approved")}
                      disabled={updatingId === booking._id}
                    >
                      {updatingId === booking._id
                        ? "Updating..."
                        : "Approve"}
                    </button>

                    <button
                      className="reject-button"
                      onClick={() => handleStatusUpdate(booking._id, "Rejected")}
                      disabled={updatingId === booking._id}
                    >
                      Reject
                    </button>

                  </div>

                )}

              </div>

            ))}

          </div>

        )}

      </div>

    </div>

  )

}

export default OwnerBookings