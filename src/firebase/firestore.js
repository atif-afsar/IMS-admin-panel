import { db } from "./config";
import { doc, getDoc, setDoc, collection, getDocs } from "firebase/firestore";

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

/**
 * Get page content from Firestore
 * @param {string} pageId - The page identifier (e.g., 'about', 'principal-message')
 * @returns {Promise<Object|null>} Page data or null if not found
 */
export const getPageContent = async (pageId) => {
  try {
    const pageDocRef = doc(db, "pages", pageId);
    const pageDoc = await getDoc(pageDocRef);
    if (pageDoc.exists()) {
      return { id: pageDoc.id, ...pageDoc.data() };
    }
    return null;
  } catch (error) {
    console.error("Error fetching page content:", error);
    throw error;
  }
};

/**
 * Save or update page content in Firestore
 * @param {string} pageId - The page identifier
 * @param {Object} data - Page content data
 */
export const savePageContent = async (pageId, data) => {
  try {
    const pageDocRef = doc(db, "pages", pageId);
    await setDoc(pageDocRef, data, { merge: true });
  } catch (error) {
    console.error("Error saving page content:", error);
    throw error;
  }
};

/**
 * Get all pages from Firestore
 * @returns {Promise<Array>} Array of page objects
 */
export const getAllPages = async () => {
  try {
    const pagesCollection = collection(db, "pages");
    const pagesSnapshot = await getDocs(pagesCollection);
    const pages = [];
    pagesSnapshot.forEach((doc) => {
      pages.push({ id: doc.id, ...doc.data() });
    });
    return pages;
  } catch (error) {
    console.error("Error fetching all pages:", error);
    throw error;
  }
};

/**
 * Get website settings from Firestore
 * @returns {Promise<Object|null>} Settings data or null if not found
 */
export const getSettings = async () => {
  try {
    const settingsDocRef = doc(db, "settings", "website");
    const settingsDoc = await getDoc(settingsDocRef);
    if (settingsDoc.exists()) {
      return settingsDoc.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching settings:", error);
    throw error;
  }
};

/**
 * Save or update website settings in Firestore
 * @param {Object} data - Settings data
 */
export const saveSettings = async (data) => {
  try {
    const settingsDocRef = doc(db, "settings", "website");
    await setDoc(settingsDocRef, data, { merge: true });
  } catch (error) {
    console.error("Error saving settings:", error);
    throw error;
  }
};

/**
 * Get content section from Firestore
 * @param {string} sectionId - The section identifier (e.g., 'hero', 'homeAbout')
 * @returns {Promise<Object|null>} Section data or null if not found
 */
export const getContentSection = async (sectionId) => {
  try {
    const sectionDocRef = doc(db, "contentSections", sectionId);
    const sectionDoc = await getDoc(sectionDocRef);
    if (sectionDoc.exists()) {
      return { id: sectionDoc.id, ...sectionDoc.data() };
    }
    return null;
  } catch (error) {
    console.error("Error fetching content section:", error);
    throw error;
  }
};

/**
 * Save or update content section in Firestore
 * @param {string} sectionId - The section identifier
 * @param {Object} data - Section content data
 */
export const saveContentSection = async (sectionId, data) => {
  try {
    const sectionDocRef = doc(db, "contentSections", sectionId);
    await setDoc(sectionDocRef, data, { merge: true });
  } catch (error) {
    console.error("Error saving content section:", error);
    throw error;
  }
};

/**
 * Get all content sections from Firestore
 * @returns {Promise<Array>} Array of section objects
 */
export const getAllContentSections = async () => {
  try {
    const sectionsCollection = collection(db, "contentSections");
    const sectionsSnapshot = await getDocs(sectionsCollection);
    const sections = [];
    sectionsSnapshot.forEach((doc) => {
      sections.push({ id: doc.id, ...doc.data() });
    });
    return sections;
  } catch (error) {
    console.error("Error fetching all content sections:", error);
    throw error;
  }
};
