
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Firebase configuration from your Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyCQk_3PkL2aWLGkfAipnLdGkCHyTA8C7xo",
  authDomain: "alohomora-28bc7.firebaseapp.com",
  projectId: "alohomora-28bc7",
  storageBucket: "alohomora-28bc7.firebasestorage.app",
  messagingSenderId: "811865446323",
  appId: "1:811865446323:web:0aeafa1a1eeda2781e1dc6",
  measurementId: "G-BDXW10YPGY"
};

// Initialize Firebase
const app = getApps().length > 0
  ? getApp()
  : initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

export default app;
