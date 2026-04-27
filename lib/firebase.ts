import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBets2TzxN-Mk4D3hWdJRRtbayrF-qsIFY",
  authDomain: "popup-76328.firebaseapp.com",
  projectId: "popup-76328",
  storageBucket: "popup-76328.firebasestorage.app",
  messagingSenderId: "333208621234",
  appId: "1:333208621234:web:dd403785b9314ec71939ab"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
