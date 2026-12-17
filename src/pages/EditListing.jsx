import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import API_BASE_URL from '../api/api'

function EditListing() {

  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    location: "",
    country: ""
  })

  const [image, setImage] = useState(null)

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

      const data = new FormData()

      data.append("title", formData.title)
      data.append("description", formData.description)
      data.append("price", formData.price)
      data.append("location", formData.location)
      data.append("country", formData.country)

      if (image) {
        data.append("image", image)
      }

      const response = await fetch(
        `${API_BASE_URL}/listings/${id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
    Accept: "application/json"
  },
          body: data
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Failed to update listing")
      }

      showToast("Listing updated successfully", "success")
      navigate(`/listings/${id}`)

    } catch (error) {
      showToast(error.message, "error")

    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {

    const fetchListing = async () => {

      try {
        setLoading(true)
        setError("")

        const response = await fetch(
          `${API_BASE_URL}/listings/api/${id}`,
          {
            credentials: "include",
            headers: {
              Accept: "application/json"
            }
          }
        )

        if (!response.ok) {
          throw new Error("Failed to fetch listing")
        }

        const result = await response.json()

        setListing(result.data)

        setFormData({
          title: result.data.title || "",
          description: result.data.description || "",
          price: result.data.price || "",
          location: result.data.location || "",
          country: result.data.country || ""
        })

      } catch (error) {
        setError(error.message)

      } finally {
        setLoading(false)
      }
    }

    fetchListing()

  }, [id])

  if (loading) {
    return (
      <div className="edit-loading">
        <div className="loader"></div>
        <p>Loading listing...</p>
      </div>
    )
  }

  if (error) {
    return <h2 className="edit-error">{error}</h2>
  }

  if (!listing) return null

  return (

    <div className="edit-page">

      <div className="edit-header">
        <h1>Edit your listing</h1>
        <p>Update your property details and keep your listing fresh.</p>
      </div>

      <div className="edit-card">

        <form onSubmit={handleSubmit}>

          <div className="edit-section">

            <h2>Basic Information</h2>
            <p>Update the main details of your property.</p>

            <div className="edit-field">

              <label>Listing Title</label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter property title"
                required
                disabled={submitting}
              />

            </div>

            <div className="edit-field">

              <label>Description</label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your property..."
                required
                disabled={submitting}
              />

            </div>

          </div>

          <div className="edit-divider"></div>

          <div className="edit-section">

            <h2>Property Image</h2>
            <p>View your current image or upload a new one.</p>

            <div className="current-image-box">

              <img
                src={listing.image?.url}
                alt={listing.title}
              />

              <div>
                <h4>Current Property Image</h4>
                <p>Upload a new image if you want to replace it.</p>
              </div>

            </div>

            <div className="edit-field">

              <label>Choose New Image</label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files[0])}
                disabled={submitting}
              />

              {image && (
                <p className="selected-image">
                  Selected: {image.name}
                </p>
              )}

            </div>

          </div>

          <div className="edit-divider"></div>

          <div className="edit-section">

            <h2>Pricing & Location</h2>
            <p>Keep your property price and location accurate.</p>

            <div className="edit-field">

              <label>Price per Night (₹)</label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Enter price"
                required
                disabled={submitting}
              />

            </div>

            <div className="edit-field">

              <label>Location</label>

              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Enter city or location"
                required
                disabled={submitting}
              />

            </div>

            <div className="edit-field">

              <label>Country</label>

              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                placeholder="Enter country"
                required
                disabled={submitting}
              />

            </div>

          </div>

          <div className="edit-actions">

            <button
              type="button"
              className="edit-cancel-btn"
              onClick={() => navigate(`/listings/${id}`)}
              disabled={submitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="edit-save-btn"
              disabled={submitting}
            >
              {submitting ? "Saving Changes..." : "Save Changes"}
            </button>

          </div>

        </form>

      </div>

    </div>

  )
}

export default EditListing