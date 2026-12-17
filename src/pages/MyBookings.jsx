import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import API_BASE_URL from '../api/api'

function MyBookings() {
  const { showToast } = useToast()

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancellingId, setCancellingId] = useState(null)
  const [payingId, setPayingId] = useState(null)

  // Fetch bookings
  const fetchBookings = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/bookings/my`,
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

  // Load Razorpay Checkout script
  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true)
        return
      }

      const script = document.createElement("script")

      script.src = "https://checkout.razorpay.com/v1/checkout.js"

      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)

      document.body.appendChild(script)
    })
  }

  // Record failed payment in backend
  const recordFailedPayment = async (failureResponse) => {
    try {
      const orderId = failureResponse.error?.metadata?.order_id
      const paymentId = failureResponse.error?.metadata?.payment_id

      if (!orderId || !paymentId) {
        throw new Error("Payment failure details are unavailable")
      }

      const response = await fetch(
        `${API_BASE_URL}/payments/failed`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            razorpay_order_id: orderId,
            razorpay_payment_id: paymentId
          })
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to record failed payment"
        )
      }

      showToast("Payment failed. You can retry your payment.", "error")

      await fetchBookings()

    } catch (error) {
      console.error("Failed payment recording error:", error)

      showToast(
        "Payment failed. We couldn't update its status. Please refresh and check your bookings.",
        "error"
      )
    } finally {
      setPayingId(null)
    }
  }

  // Handle payment
  const handlePayment = async (booking) => {
    try {
      setPayingId(booking._id)

      // Load Razorpay SDK
      const loaded = await loadRazorpay()

      if (!loaded) {
        throw new Error("Unable to load Razorpay Checkout")
      }

      // Create Razorpay order
      const orderResponse = await fetch(
        `${API_BASE_URL}/payments/create-order/${booking._id}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json"
          }
        }
      )

      const orderResult = await orderResponse.json()

      if (!orderResponse.ok) {
        throw new Error(
          orderResult.message || "Unable to create payment order"
        )
      }

      const order = orderResult.data

      // Razorpay Checkout options
      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Stayora",
        description: `Booking payment for ${booking.listing?.title || "Property"}`,
        order_id: order.orderId,

        // Successful payment handler
        handler: async function (paymentResponse) {
          try {
            const verifyResponse = await fetch(
              `${API_BASE_URL}/payments/verify`,
              {
                method: "POST",
                credentials: "include",
                headers: {
                  "Content-Type": "application/json",
                  Accept: "application/json"
                },
                body: JSON.stringify(paymentResponse)
              }
            )

            const verifyResult = await verifyResponse.json()

            if (!verifyResponse.ok) {
              throw new Error(
                verifyResult.message || "Payment verification failed"
              )
            }

            showToast(
              "Payment successful! Your booking is confirmed.",
              "success"
            )

            await fetchBookings()

          } catch (error) {
            showToast(error.message, "error")
            await fetchBookings()
          } finally {
            setPayingId(null)
          }
        },

        // Checkout modal dismissed
        modal: {
          ondismiss: function () {
            setPayingId(null)
          }
        },

        theme: {
          color: "#2563eb"
        }
      }

      const razorpay = new window.Razorpay(options)

      // Failed payment handler
      razorpay.on("payment.failed", async function (response) {
        await recordFailedPayment(response)
      })

      razorpay.open()

    } catch (error) {
      showToast(error.message, "error")
      setPayingId(null)
    }
  }

  // Cancel booking
  const handleCancel = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return
    }

    try {
      setCancellingId(bookingId)

      const response = await fetch(
        `${API_BASE_URL}/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            Accept: "application/json"
          }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to cancel booking"
        )
      }

      showToast(
        result.message || "Booking cancelled successfully!",
        "success"
      )

      setBookings((previous) =>
        previous.map((booking) =>
          booking._id === bookingId
            ? { ...booking, status: "Cancelled" }
            : booking
        )
      )

    } catch (error) {
      showToast(error.message, "error")
    } finally {
      setCancellingId(null)
    }
  }

  // Loading screen
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading your bookings...</p>
      </div>
    )
  }

  return (
    <div className="bookings-page">

      <h1>My Bookings</h1>

      {bookings.length === 0 ? (

        <div className="empty-bookings">
          <h2>No bookings yet</h2>
          <p>Your booking requests will appear here.</p>
          <Link to="/">Explore Properties</Link>
        </div>

      ) : (

        <div className="bookings-grid">

          {bookings.map((booking) => (

            <div className="booking-card" key={booking._id}>

              <h2>
                {booking.listing?.title || "Property unavailable"}
              </h2>

              {booking.listing?.image?.url && (
                <img
                  src={booking.listing.image.url}
                  alt={booking.listing.title}
                />
              )}

              <p>
                <strong>Check-in:</strong>{" "}
                {new Date(booking.checkIn).toLocaleDateString()}
              </p>

              <p>
                <strong>Check-out:</strong>{" "}
                {new Date(booking.checkOut).toLocaleDateString()}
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
                <strong>Status:</strong>{" "}
                <span className={`booking-status ${booking.status?.toLowerCase()}`}>
                  {booking.status}
                </span>
              </p>

              {booking.paymentStatus && (
                <p>
                  <strong>Payment:</strong> {booking.paymentStatus}
                </p>
              )}

              {booking.listing?._id && (
                <Link to={`/listings/${booking.listing._id}`}>
                  View Property
                </Link>
              )}

              {/* Pay Now button */}
              {booking.status === "Approved" && (
                <button
                  className="pay-now-btn"
                  onClick={() => handlePayment(booking)}
                  disabled={payingId !== null}
                >
                  {payingId === booking._id
                    ? "Processing..."
                    : "Pay Now"}
                </button>
              )}

              {/* Cancel Booking button */}
              {(booking.status === "Pending" ||
                booking.status === "Approved") && (

                <button
                  onClick={() => handleCancel(booking._id)}
                  disabled={
                    cancellingId === booking._id ||
                    payingId === booking._id
                  }
                >
                  {cancellingId === booking._id
                    ? "Cancelling..."
                    : "Cancel Booking"}
                </button>

              )}

            </div>

          ))}

        </div>

      )}

    </div>
  )
}

export default MyBookings