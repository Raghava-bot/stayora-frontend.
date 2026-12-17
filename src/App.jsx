import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import './App.css'

import ListingCard from './components/ListingCard'
import ListingDetails from './components/ListingDetails'
import Signup from './pages/Signup'
import Login from './pages/Login'
import ProtectedRoute from './components/ProtectedRoute'
import CreateListing from './pages/CreateListing'
import EditListing from './pages/EditListing'
import Navbar from './components/Navbar'
import { ToastProvider } from './context/ToastContext'
import API_BASE_URL from './api/api'
import MyBookings from './pages/MyBookings'
import OwnerBookings from './pages/OwnerBookings'
import MyPayments from './pages/MyPayments'
import MyListings from './pages/MyListings'

function App() {

  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [currentUser, setCurrentUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [sortOrder, setSortOrder] = useState("recommended")

  const categories = [
    "All",
    "Beach",
    "Mountains",
    "Castles",
    "Amazing Pools",
    "Camping",
    "Farms",
    "Arctic",
    "Domes"
  ]

  // Filter listings
  const filteredListings = listings.filter((listing) => {

    const search = searchQuery.trim().toLowerCase()

    const matchesSearch =
      listing.title?.toLowerCase().includes(search) ||
      listing.location?.toLowerCase().includes(search) ||
      listing.country?.toLowerCase().includes(search)

    const matchesCategory =
      selectedCategory === "All" ||
      listing.category === selectedCategory

    const matchesMinPrice =
      minPrice === "" || listing.price >= Number(minPrice)

    const matchesMaxPrice =
      maxPrice === "" || listing.price <= Number(maxPrice)

    return (
      matchesSearch &&
      matchesCategory &&
      matchesMinPrice &&
      matchesMaxPrice
    )
  })

  // Sort listings
  const sortedListings = [...filteredListings].sort((a, b) => {

    switch (sortOrder) {

      case "price-low-high":
        return a.price - b.price

      case "price-high-low":
        return b.price - a.price

      case "newest":
        return new Date(b.createdAt) - new Date(a.createdAt)

      case "oldest":
        return new Date(a.createdAt) - new Date(b.createdAt)

      default:
        return 0
    }
  })

  // Fetch all listings
  useEffect(() => {

    const fetchListings = async () => {

      try {

        const response = await fetch(
          `${API_BASE_URL}/listings/api/all`,
          {
            headers: {
              Accept: "application/json"
            }
          }
        )

        if (!response.ok) {
          throw new Error("Failed to fetch listings")
        }

        const result = await response.json()

        setListings(result.data)

      } catch (err) {

        setError(err.message)

      } finally {

        setLoading(false)

      }
    }

    fetchListings()

  }, [])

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

        const result = await response.json()

        if (response.ok) {
          setCurrentUser(result.user)
        } else {
          setCurrentUser(null)
        }

      } catch (error) {

        console.log(error)
        setCurrentUser(null)

      } finally {

        setAuthLoading(false)

      }
    }

    fetchCurrentUser()

  }, [])

  // Loading component
  const LoadingIndicator = () => (
    <div className="loading-container">
      <div className="loader"></div>
      <p>Loading listings...</p>
    </div>
  )

  // Listings error component
  const ErrorMessage = () => (
    <h2>Error: {error}</h2>
  )

  // Listings display component
  const ListingsDisplay = ({ showCategories = false }) => (
    <>
      <h1>All Listings</h1>

      {showCategories && (
        <div className="categories">

          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={
                selectedCategory === category ? "active" : ""
              }
            >
              {category}
            </button>
          ))}

        </div>
      )}

      <div className="listing-filters">

        <input
          type="text"
          placeholder="Search by title, location or country..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <div className="price-filter">

          <input
            type="number"
            placeholder="Minimum price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />

          <input
            type="number"
            placeholder="Maximum price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />

        </div>

        <div className="sort-filter">

          <label>Sort by: </label>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="recommended">Recommended</option>
            <option value="price-low-high">Price: Low to High</option>
            <option value="price-high-low">Price: High to Low</option>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>

        </div>

      </div>

      <div className="listings-grid">

        {sortedListings.map((listing) => (
          <ListingCard
            key={listing._id}
            listing={listing}
          />
        ))}

        {filteredListings.length === 0 && (
          <p>No listings found.</p>
        )}

      </div>
    </>
  )

  return (
    <>
      <ToastProvider>

        <Navbar
          currentUser={currentUser}
          setCurrentUser={setCurrentUser}
        />

        <Routes>

          {/* Home Page */}
          <Route
            path="/"
            element={
              loading ? (
                <LoadingIndicator />
              ) : error ? (
                <ErrorMessage />
              ) : (
                <ListingsDisplay showCategories={true} />
              )
            }
          />

          {/* All Listings Page */}
          <Route
            path="/listings"
            element={
              loading ? (
                <LoadingIndicator />
              ) : error ? (
                <ErrorMessage />
              ) : (
                <ListingsDisplay />
              )
            }
          />

          {/* Listing Details */}
          <Route
            path="/listings/:id"
            element={
              <ListingDetails setListings={setListings} />
            }
          />

          {/* Signup */}
          <Route
            path="/signup"
            element={<Signup />}
          />

          {/* Login */}
          <Route
            path="/login"
            element={
              <Login setCurrentUser={setCurrentUser} />
            }
          />

          {/* Protected Test Page */}
          <Route
            path="/protected-test"
            element={
              <ProtectedRoute
                currentUser={currentUser}
                authLoading={authLoading}
              >
                <h1>Protected Page</h1>
              </ProtectedRoute>
            }
          />

          {/* Create Listing */}
          <Route
            path="/listings/new"
            element={
              <ProtectedRoute
                currentUser={currentUser}
                authLoading={authLoading}
              >
                <CreateListing />
              </ProtectedRoute>
            }
          />

          {/* Edit Listing */}
          <Route
            path="/listings/:id/edit"
            element={
              <ProtectedRoute
                currentUser={currentUser}
                authLoading={authLoading}
              >
                <EditListing />
              </ProtectedRoute>
            }
          />
          {/* Guest Bookings */}
<Route
  path="/my-bookings"
  element={
    <ProtectedRoute
      currentUser={currentUser}
      authLoading={authLoading}
    >
      <MyBookings />
    </ProtectedRoute>
  }
/>

{/* Owner Booking Requests */}
<Route
  path="/owner/bookings"
  element={
    <ProtectedRoute
      currentUser={currentUser}
      authLoading={authLoading}
    >
      <OwnerBookings />
    </ProtectedRoute>
  }
/>
{/* My Payments */}
<Route
  path="/my-payments"
  element={
    <ProtectedRoute
      currentUser={currentUser}
      authLoading={authLoading}
    >
      <MyPayments />
    </ProtectedRoute>
  }
/><Route
  path="/my-listings"
  element={
    <ProtectedRoute
      currentUser={currentUser}
      authLoading={authLoading}
    >
      <MyListings />
    </ProtectedRoute>
  }
/>
        </Routes>

      </ToastProvider>
    </>
  )
}

export default App