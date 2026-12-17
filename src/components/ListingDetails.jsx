import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import API_BASE_URL from '../api/api'

function ListingDetails({ setListings }) {

  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [currentUser, setCurrentUser] = useState(null)

  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [deletingReviewId, setDeletingReviewId] = useState(null)
  const [deletingListing, setDeletingListing] = useState(false)

  const [reviewData, setReviewData] = useState({
    comment: "",
    rating: 5
  })

  // Booking state
  const [bookingData, setBookingData] = useState({
    checkIn: "",
    checkOut: "",
    guests: 1
  })

  const [bookingSubmitting, setBookingSubmitting] = useState(false)

  const today = new Date().toISOString().split("T")[0]

  // Calculate booking nights
  const calculateNights = () => {

    if (!bookingData.checkIn || !bookingData.checkOut) {
      return 0
    }

    const checkIn = new Date(`${bookingData.checkIn}T00:00:00`)
    const checkOut = new Date(`${bookingData.checkOut}T00:00:00`)

    const difference = checkOut - checkIn

    return Math.ceil(difference / (1000 * 60 * 60 * 24))

  }

  const nights = calculateNights()

  const totalPrice = listing
    ? nights * Number(listing.price)
    : 0

  const isOwner =
    currentUser?.id === listing?.owner?._id ||
    currentUser?._id === listing?.owner?._id

  // Fetch listing details
  useEffect(() => {

    const fetchListing = async () => {

      try {

        setLoading(true)
        setError("")
        setListing(null)

        const response = await fetch(
          `${API_BASE_URL}/listings/api/${id}`,
          {
            headers: {
              Accept: "application/json"
            }
          }
        )

        if (!response.ok) {
          throw new Error("Listing not found")
        }

        const result = await response.json()

        setListing(result.data)

      } catch (err) {

        setError(err.message)

      } finally {

        setLoading(false)

      }

    }

    fetchListing()

  }, [id])


  // Fetch current logged-in user
  useEffect(() => {

    const fetchCurrentUser = async () => {

      try {

        const response = await fetch(
          `${API_BASE_URL}/api/current-user`,
          {
            credentials: "include",
            headers: {
              Accept: "application/json"
            }
          }
        )

        if (!response.ok) {
          setCurrentUser(null)
          return
        }

        const result = await response.json()

        setCurrentUser(result.user)

      } catch (error) {

        console.log(error)
        setCurrentUser(null)

      }

    }

    fetchCurrentUser()

  }, [])


  // Handle review form changes
  const handleReviewChange = (e) => {

    setReviewData({
      ...reviewData,
      [e.target.name]: e.target.value
    })

  }


  // Submit review
  const handleReviewSubmit = async (e) => {

    e.preventDefault()

    if (reviewSubmitting) return

    try {

      setReviewSubmitting(true)

      const response = await fetch(
        `${API_BASE_URL}/listings/${id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          credentials: "include",
          body: JSON.stringify(reviewData)
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Failed to add review")
      }

      showToast(result.message || "Review added successfully!", "success")

      setListing((prevListing) => ({
        ...prevListing,
        review: [...(prevListing.review || []), result.data]
      }))

      setReviewData({
        comment: "",
        rating: 5
      })

    } catch (error) {

      showToast(error.message, "error")

    } finally {

      setReviewSubmitting(false)

    }

  }


  // Handle booking form changes
  const handleBookingChange = (e) => {

    setBookingData({
      ...bookingData,
      [e.target.name]: e.target.value
    })

  }


  // Submit booking request
  const handleBookingSubmit = async (e) => {

    e.preventDefault()

    if (bookingSubmitting) return

    if (!currentUser) {
      showToast("Please login to book this property.", "error")
      navigate("/login")
      return
    }

    if (nights <= 0) {
      showToast("Please select valid check-in and check-out dates.", "error")
      return
    }

    if (Number(bookingData.guests) < 1) {
      showToast("At least one guest is required.", "error")
      return
    }

    try {

      setBookingSubmitting(true)

      const response = await fetch(
        `${API_BASE_URL}/bookings`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            listing: id,
            listingId: id,
            checkIn: bookingData.checkIn,
            checkOut: bookingData.checkOut,
            guests: Number(bookingData.guests)
          })
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Booking request failed")
      }

      showToast(
        result.message || "Booking request submitted successfully!",
        "success"
      )

      setBookingData({
        checkIn: "",
        checkOut: "",
        guests: 1
      })

    } catch (error) {

      showToast(error.message, "error")

    } finally {

      setBookingSubmitting(false)

    }

  }


  // Delete listing
  const handleDelete = async () => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this listing?"
    )

    if (!confirmDelete) return

    try {

      setDeletingListing(true)

      const response = await fetch(
        `${API_BASE_URL}/listings/${id}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Accept: "application/json"
          }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete listing")
      }

      setListings((prevListings) =>
        prevListings.filter((listing) => listing._id !== id)
      )

      showToast(result.message || "Listing deleted successfully!", "success")

      navigate("/")

    } catch (error) {

      showToast(error.message, "error")

    } finally {

      setDeletingListing(false)

    }

  }


  // Delete review
  const handleReviewDelete = async (reviewId) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this review?"
    )

    if (!confirmDelete) return

    try {

      setDeletingReviewId(reviewId)

      const response = await fetch(
        `${API_BASE_URL}/listings/${id}/reviews/${reviewId}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Accept: "application/json"
          }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete review")
      }

      showToast(result.message || "Review deleted successfully!", "success")

      setListing((prevListing) => ({
        ...prevListing,
        review: prevListing.review.filter(
          (review) => review._id !== reviewId
        )
      }))

    } catch (error) {

      showToast(error.message, "error")

    } finally {

      setDeletingReviewId(null)

    }

  }


  if (loading) {

    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading listing details...</p>
      </div>
    )

  }


  if (error) {

    return (
      <div className="error-container">
        <h2>{error}</h2>
        <Link to="/listings">Back to Listings</Link>
      </div>
    )

  }


  if (!listing) return null


  return (

    <div className="details-container">

      <Link to="/listings" className="back-link">
        ← Back to Listings
      </Link>

      <h1>{listing.title}</h1>

      <p className="details-location">
        {listing.location}, {listing.country}
      </p>


      <div className="details-content">

        <div className="details-image-section">

          <img
            src={listing.image?.url}
            alt={listing.title}
          />

        </div>


        <div className="details-info-section">

          <h2>Property Information</h2>

          <h3>₹{listing.price} / night</h3>

          <p>{listing.description}</p>

          {isOwner && (

            <div>

              <Link to={`/listings/${id}/edit`}>
                <button disabled={deletingListing}>
                  Edit Listing
                </button>
              </Link>

              <button
                onClick={handleDelete}
                disabled={deletingListing}
              >
                {deletingListing ? "Deleting..." : "Delete Listing"}
              </button>

            </div>

          )}

        </div>

      </div>


      {/* Booking Section */}

      {!isOwner && (

        <div className="booking-section">

          <h2>Book This Property</h2>

          <h3>₹{listing.price} / night</h3>

          {!currentUser ? (

            <p>
              Please <Link to="/login">login</Link> to book this property.
            </p>

          ) : (

            <form onSubmit={handleBookingSubmit}>

              <div className="booking-form-grid">

                <div>
                  <label>Check-in</label>

                  <input
                    type="date"
                    name="checkIn"
                    min={today}
                    value={bookingData.checkIn}
                    onChange={handleBookingChange}
                    required
                    disabled={bookingSubmitting}
                  />
                </div>

                <div>
                  <label>Check-out</label>

                  <input
                    type="date"
                    name="checkOut"
                    min={bookingData.checkIn || today}
                    value={bookingData.checkOut}
                    onChange={handleBookingChange}
                    required
                    disabled={bookingSubmitting}
                  />
                </div>

                <div>
                  <label>Guests</label>

                  <input
                    type="number"
                    name="guests"
                    min="1"
                    value={bookingData.guests}
                    onChange={handleBookingChange}
                    required
                    disabled={bookingSubmitting}
                  />
                </div>

              </div>

              {nights > 0 && (

                <div className="booking-price-summary">

                  <p>
                    ₹{listing.price} × {nights} nights
                  </p>

                  <h3>
                    Estimated Total: ₹{totalPrice}
                  </h3>

                </div>

              )}

              <button
                type="submit"
                disabled={bookingSubmitting || nights <= 0}
              >
                {bookingSubmitting
                  ? "Submitting Request..."
                  : "Request Booking"}
              </button>

              <p className="booking-note">
                Your booking will remain pending until the property owner approves it.
              </p>

            </form>

          )}

        </div>

      )}


      {/* Property Owner */}

      <div className="owner-section">

        <h2>Property Owner</h2>

        <p>
          {listing.owner?.username || "Owner information unavailable"}
        </p>

      </div>


      {/* Reviews */}

      <div className="reviews-section">

        <h2>Customer Reviews</h2>

        <form onSubmit={handleReviewSubmit}>

          <div>

            <label>Rating:</label>

            <select
              name="rating"
              value={reviewData.rating}
              onChange={handleReviewChange}
              disabled={reviewSubmitting}
            >
              <option value="5">5 - Excellent</option>
              <option value="4">4 - Very Good</option>
              <option value="3">3 - Good</option>
              <option value="2">2 - Poor</option>
              <option value="1">1 - Very Poor</option>
            </select>

          </div>

          <div>

            <label>Comment:</label>

            <textarea
              name="comment"
              value={reviewData.comment}
              onChange={handleReviewChange}
              placeholder="Write your review..."
              required
              disabled={reviewSubmitting}
            />

          </div>

          <button
            type="submit"
            disabled={reviewSubmitting}
          >
            {reviewSubmitting ? "Submitting..." : "Submit Review"}
          </button>

        </form>


        {listing.review?.length > 0 ? (

          listing.review.map((review) => (

            <div className="review-card" key={review._id}>

              <h4>
                {review.author?.username || "Anonymous"}
              </h4>

              <p>Rating: {review.rating} / 5</p>

              <p>{review.comment}</p>

              {(currentUser?.id === review.author?._id ||
                currentUser?._id === review.author?._id) && (

                <button
                  onClick={() => handleReviewDelete(review._id)}
                  disabled={deletingReviewId === review._id}
                >
                  {deletingReviewId === review._id
                    ? "Deleting..."
                    : "Delete Review"}
                </button>

              )}

            </div>

          ))

        ) : (

          <p>No reviews yet.</p>

        )}

      </div>

    </div>

  )

}

export default ListingDetails