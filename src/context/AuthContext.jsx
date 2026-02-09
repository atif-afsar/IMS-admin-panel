import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { doSignInWithEmailAndPassword, doSignOut } from '../firebase/auth';
import { getUserProfile } from '../firebase/firestore';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [roleCheckLoading, setRoleCheckLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setRoleCheckLoading(true);
        try {
          const userProfile = await getUserProfile(user.uid);
          // Check if user has admin role
          if (userProfile && userProfile.role === 'admin') {
            setIsAdmin(true);
          } else {
            console.warn("User is authenticated but not an admin.");
            setIsAdmin(false);
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
          setIsAdmin(false);
        }
        setRoleCheckLoading(false);
      } else {
        setIsAdmin(false);
        setRoleCheckLoading(false);
      }
      
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = (email, password) => {
    return doSignInWithEmailAndPassword(email, password);
  };

  const logout = () => {
    return doSignOut();
  };

  const value = {
    currentUser,
    isAdmin,
    login,
    logout,
    loading,
    roleCheckLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};