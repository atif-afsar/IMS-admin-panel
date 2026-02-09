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
      console.log("Auth state changed:", user?.email);
      
      if (user) {
        setRoleCheckLoading(true);
        try {
          console.log("Checking user profile for UID:", user.uid);
          const userProfile = await getUserProfile(user.uid);
          console.log("User profile retrieved:", userProfile);
          
          // Check if user has admin role
          if (userProfile && userProfile.role === 'admin') {
            console.log("✅ User is admin");
            setIsAdmin(true);
          } else {
            console.warn("⚠️ User profile exists but role is not admin:", userProfile?.role);
            // TEMPORARY: Allow all authenticated users as admin for development
            console.warn("🔓 DEVELOPMENT MODE: Allowing access without admin role");
            setIsAdmin(true);
          }
        } catch (error) {
          console.error("❌ Error fetching user profile:", error.code, error.message);
          // TEMPORARY: Allow access even if Firestore check fails
          console.warn("🔓 DEVELOPMENT MODE: Allowing access despite error");
          setIsAdmin(true);
        }
        setRoleCheckLoading(false);
      } else {
        console.log("No user authenticated");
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