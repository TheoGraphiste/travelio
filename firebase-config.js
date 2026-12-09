import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAGnRTCNTXt7yrrPWX_xoqBCiuS8jbUml8",
  authDomain: "travelio-theographiste.firebaseapp.com",
  projectId: "travelio-theographiste",
  storageBucket: "travelio-theographiste.firebasestorage.app",
  messagingSenderId: "38075562703",
  appId: "1:38075562703:web:0b3638655606674a9cd5ba",
  measurementId: "G-Z6SQXK7P7Y"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, "travelio");
