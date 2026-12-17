import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import API_BASE_URL from '../api/api'

function CreateListing() {

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    location: "",
    country: "",
    category: ""
  })

  const [image, setImage] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const navigate = useNavigate()
  const { showToast } = useToast()

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })

  }

  const handleImageChange = (e) => {

    setImage(e.target.files[0])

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
      data.append("category", formData.category)

      if (image) {
        data.append("image", image)
      }

      const response = await fetch(
        `${API_BASE_URL}/listings`,
       {
  method: "POST",
  credentials: "include",
  headers: {
    Accept: "application/json"
  },
  body: data
}
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Failed to create listing")
      }

      showToast("Listing created successfully", "success")

      navigate(`/listings/${result.data._id}`)

    } catch (error) {

      showToast(error.message, "error")

    } finally {

      setSubmitting(false)

    }

  }

  return (

    <div className="create-listing-container">

      <h1>Create New Listing</h1>

      <form
        className="listing-form"
        onSubmit={handleSubmit}
      >

        <label>Title</label>

        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
          disabled={submitting}
        />

        <label>Description</label>

        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
          disabled={submitting}
        />

        <label>Image</label>

        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          disabled={submitting}
        />

        <label>Price</label>

        <input
          type="number"
          name="price"
          value={formData.price}
          onChange={handleChange}
          required
          disabled={submitting}
        />

        <label>Location</label>

        <input
          type="text"
          name="location"
          value={formData.location}
          onChange={handleChange}
          required
          disabled={submitting}
        />

        <label>Country</label>

        <input
          type="text"
          name="country"
          value={formData.country}
          onChange={handleChange}
          required
          disabled={submitting}
        />

        <label>Category</label>

        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
          disabled={submitting}
        >

          <option value="">Select Category</option>
          <option value="Beach">Beach</option>
          <option value="Mountains">Mountains</option>
          <option value="Castles">Castles</option>
          <option value="Amazing Pools">Amazing Pools</option>
          <option value="Camping">Camping</option>
          <option value="Farms">Farms</option>
          <option value="Arctic">Arctic</option>
          <option value="Domes">Domes</option>

        </select>

        <button type="submit" disabled={submitting}>
          {submitting ? "Creating Listing..." : "Create Listing"}
        </button>

      </form>

    </div>

  )

}

export default CreateListing