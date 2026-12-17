import { Link } from 'react-router-dom'

function ListingCard({ listing }) {

  return (
    <Link
      to={`/listings/${listing._id}`}
      className="listing-link"
    >

      <div className="listing-card">

        <img
          src={listing.image?.url}
          alt={listing.title}
          className="listing-image"
        />

        <div className="listing-details">

          <h3>{listing.title}</h3>

          <p>{listing.location}</p>

          <p className="listing-price">
            ₹{listing.price} <span>/ night</span>
          </p>

        </div>

      </div>

    </Link>
  )
}

export default ListingCard