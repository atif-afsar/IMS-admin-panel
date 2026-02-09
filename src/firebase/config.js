import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCvxJ9UZMURl6YOMo68yAPkH2Ry7Qx0Lyc",
  authDomain: "ims-website-d3baf.firebaseapp.com",
  projectId: "ims-website-d3baf",
  storageBucket: "ims-website-d3baf.firebasestorage.app",
  messagingSenderId: "131023934613",
  appId: "1:131023934613:web:ecee5b4c2edef47cc2379c"
};

// Debug: Check if config is loaded correctly
console.log("Firebase Config:", {
  apiKey: firebaseConfig.apiKey ? "✓ Loaded" : "✗ Missing",
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  storageBucket: firebaseConfig.storageBucket,
  messagingSenderId: firebaseConfig.messagingSenderId,
  appId: firebaseConfig.appId ? "✓ Loaded" : "✗ Missing"
});

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Initialize Storage with error handling
let storage;
try {
  storage = getStorage(app);
  console.log("✅ Firebase Storage initialized successfully");
} catch (error) {
  console.error("❌ Firebase Storage initialization failed:", error);
  console.error("Please enable Firebase Storage in Firebase Console");
}

export { storage };

console.log("✅ Firebase initialized successfully");

export default app;
