import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

export default function ProtectedRoutes({ children }) {
  const { userToken } = useContext(AuthContext);
  const location = useLocation();

  if (userToken) {
    return children;
  }

  return <Navigate to="/login" state={{ from: location.pathname }} replace />;
}
