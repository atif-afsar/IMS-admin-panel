import { db } from "./config";
import { doc, getDoc, setDoc } from "firebase/firestore";

/**
 * Get user profile from Firestore
 * @param {string} uid 
 * @returns {Promise<Object|null>} User data or null if not found
 */
export const getUserProfile = async (uid) => {
  try {
    const userDocRef = doc(db, "users", uid);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      return userDoc.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw error;
  }
};

/**
 * Create or update user profile in Firestore
 * @param {string} uid 
 * @param {Object} data 
 */
export const setUserProfile = async (uid, data) => {
  try {
    const userDocRef = doc(db, "users", uid);
    await setDoc(userDocRef, data, { merge: true });
  } catch (error) {
    console.error("Error setting user profile:", error);
    throw error;
  }
};
