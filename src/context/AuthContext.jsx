import { createContext, useState, useCallback } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [email, setEmail] = useState('Guest User');
  const [userId, setUserId] = useState('guest-user');
  const [loading, setLoading] = useState(false);

  const login = useCallback((userEmail, userIdValue) => {
    setEmail(userEmail || 'Guest User');
    setUserId(userIdValue || 'guest-user');
    setIsLoggedIn(true);
  }, []);

  const logout = useCallback(() => {
    setEmail('Guest User');
    setUserId('guest-user');
    setIsLoggedIn(true);
  }, []);

  const checkAuthStatus = useCallback(async () => {
    setLoading(false);
    login('Guest User', 'guest-user');
  }, [login]);

  const value = {
    isLoggedIn,
    email,
    userId,
    loading,
    login,
    logout,
    checkAuthStatus,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
