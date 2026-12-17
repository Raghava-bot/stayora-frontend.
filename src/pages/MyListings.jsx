import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import API_BASE_URL from '../api/api'

function MyListings() {

  const { showToast } = useToast()
  const navigate = useNavigate()

  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)

  const fetchListings = async () => {
    try {

      const response = await fetch(
        `${API_BASE_URL}/listings/my-listings`,
        {
          credentials: "include",
          headers: {
            Accept: "application/json"
          }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch listings")
      }

      setListings(result.data || [])

    } catch (error) {
      showToast(error.message, "error")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchListings()
  }, [])

  const handleDelete = async (listingId) => {

    const confirmed = window.confirm(
      "Are you sure you want to delete this listing?"
    )

    if (!confirmed) return

    try {

      setDeletingId(listingId)

      const response = await fetch(
        `${API_BASE_URL}/listings/${listingId}`,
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

      setListings(previous =>
        previous.filter(listing => listing._id !== listingId)
      )

      showToast("Listing deleted successfully", "success")

    } catch (error) {
      showToast(error.message, "error")
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading your listings...</p>
      </div>
    )
  }

  return (

    <div className="my-listings-page">

      <div className="my-listings-header">

        <div>
          <h1>My Listings</h1>
          <p>Manage all the properties you have created.</p>
        </div>

        <Link to="/listings/new" className="create-listing-button">
          + Create Listing
        </Link>

      </div>

      <div className="my-listings-count">
        Total Properties: <strong>{listings.length}</strong>
      </div>

      {listings.length === 0 ? (

        <div className="empty-listings">
          <h2>No properties yet</h2>
          <p>Create your first property listing.</p>

          <Link to="/listings/new">
            Create Listing
          </Link>
        </div>

      ) : (

        <div className="my-listings-grid">

          {listings.map(listing => (

            <div className="my-listing-card" key={listing._id}>

              <Link to={`/listings/${listing._id}`}>
                <img
                  src={listing.image?.url}
                  alt={listing.title}
                />
              </Link>

              <div className="my-listing-content">

                <h3>{listing.title}</h3>

                <p>{listing.location}, {listing.country}</p>

                <p className="my-listing-price">
                  ₹{listing.price} / night
                </p>

                <p>
                  Category: {listing.category}
                </p>

                <div className="my-listing-actions">

                  <button
                    onClick={() => navigate(`/listings/${listing._id}/edit`)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-listing-button"
                    onClick={() => handleDelete(listing._id)}
                    disabled={deletingId === listing._id}
                  >
                    {deletingId === listing._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>

  )
}

export default MyListings