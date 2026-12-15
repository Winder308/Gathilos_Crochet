// Frontend/src/firebase.js

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";


const firebaseConfig = {
  apiKey: "AIzaSyCG3nRreU767RUpf0kVw58jM0LyHLKZcVc",
  authDomain: "gathilos-crochet.firebaseapp.com",
  projectId: "gathilos-crochet",
  storageBucket: "gathilos-crochet.appspot.com",
  messagingSenderId: "1005916497880",
  appId: "1:1005916497880:web:7f658f35be8861d4bbf4ad",
  measurementId: "G-GC5MZS3C4Q"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);