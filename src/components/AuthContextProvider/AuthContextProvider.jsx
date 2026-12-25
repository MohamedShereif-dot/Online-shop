import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { APP_CONFIG } from '../../constants/api';
import { AUTH_UNAUTHORIZED_EVENT } from '../../constants/httpClient';
import { isTokenValid } from '../../constants/jwt';
import { AuthContext } from '../../context/AuthContext';

export default function AuthContextProvider({ children }) {
  const [userToken, setUserToken] = useState(() => {
    const stored = localStorage.getItem(APP_CONFIG.TOKEN_KEY);
    if (isTokenValid(stored)) {
      return stored;
    }
    if (stored) {
      localStorage.removeItem(APP_CONFIG.TOKEN_KEY);
    }
    return null;
  });

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === APP_CONFIG.TOKEN_KEY) {
        const nextToken = event.newValue;
        setUserToken(isTokenValid(nextToken) ? nextToken : null);
      }
    };

    const handleUnauthorized = () => {
      setUserToken(null);
      toast.error('Your session expired. Please sign in again.');
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, []);

  return (
    <AuthContext.Provider value={{ userToken, setUserToken }}>
      {children}
    </AuthContext.Provider>
  );
}
