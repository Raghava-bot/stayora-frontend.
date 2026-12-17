import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children, currentUser, authLoading }) {

  if (authLoading) {

    return (

      <div className="loading-container">
        <div className="loader"></div>
        <p>Checking authentication...</p>
      </div>

    )

  }


  if (!currentUser) {
    return <Navigate to="/login" replace />
  }


  return children

}

export default ProtectedRoute