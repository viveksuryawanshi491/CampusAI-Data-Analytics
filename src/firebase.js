import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyCNyCMEMgi75tLl8RGxXDcDmfv0j0AD5-s",
    authDomain: "campusnotes-ai.firebaseapp.com",
    projectId: "campusnotes-ai",
    storageBucket: "campusnotes-ai.firebasestorage.app",
    messagingSenderId: "506126934265",
    appId: "1:506126934265:web:3167ee2f9db82500114228",
    measurementId: "G-9HY99ZEHCH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const db = getFirestore(app);

export { auth, googleProvider, db, analytics };
