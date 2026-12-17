import { useEffect, useState } from 'react'
import API_BASE_URL from '../api/api'

function MyPayments() {

  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {

    const fetchPayments = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/payments/my`,
          {
            credentials: "include",
            headers: {
              Accept: "application/json"
            }
          }
        )

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch payments")
        }

        setPayments(result.data || [])

      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchPayments()

  }, [])

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    })
  }

  const formatAmount = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(amount / 100)
  }

  const getStatusClass = (status) => {
    switch (status) {
      case "Captured":
        return "payment-success"

      case "Failed":
        return "payment-failed"

      default:
        return "payment-pending"
    }
  }

  if (loading) {
    return (
      <div className="payments-message">
        <div className="loader"></div>
        <p>Loading payment history...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="payments-message">
        <h2>Unable to load payments</h2>
        <p>{error}</p>
      </div>
    )
  }

  return (
    <div className="my-payments-container">

      <div className="payments-header">
        <h2>My Payments</h2>
        
        <p>View your complete payment history.</p>
      </div>

      {payments.length === 0 ? (

        <div className="empty-payments">
          <h2>No payments yet</h2>
          <p>Your payment transactions will appear here.</p>
        </div>

      ) : (

        <div className="payments-list">

          {payments.map((payment) => {

            const booking = payment.booking
            const listing = booking?.listing

            return (
              <div className="payment-card" key={payment._id}>

                <div className="payment-card-header">

                  <div>
                    <h3>{listing?.title || "Listing unavailable"}</h3>

                    <p className="payment-location">
                      {listing?.location || "Location unavailable"}
                    </p>
                  </div>

                  <span className={`payment-status ${getStatusClass(payment.status)}`}>
                    {payment.status}
                  </span>

                </div>

                <div className="payment-details">

                  <div>
                    <span>Amount</span>
                    <strong>{formatAmount(payment.amount)}</strong>
                  </div>

                  <div>
                    <span>Payment Date</span>
                    <strong>{formatDate(payment.createdAt)}</strong>
                  </div>

                  <div>
                    <span>Booking Status</span>
                    <strong>{booking?.status || "Unavailable"}</strong>
                  </div>

                  <div>
                    <span>Check-in</span>
                    <strong>
                      {booking?.checkIn
                        ? formatDate(booking.checkIn)
                        : "N/A"}
                    </strong>
                  </div>

                  <div>
                    <span>Check-out</span>
                    <strong>
                      {booking?.checkOut
                        ? formatDate(booking.checkOut)
                        : "N/A"}
                    </strong>
                  </div>

                  <div>
                    <span>Payment ID</span>
                    <strong className="payment-id">
                      {payment.razorpayPaymentId || "Not available"}
                    </strong>
                  </div>

                </div>

              </div>
            )
          })}

        </div>

      )}

    </div>
  )
}

export default MyPayments