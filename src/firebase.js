import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBMvlg-4tttNB5Mm7UDgMVrT0izKW46mnU",
  authDomain: "projetreact-ca9bd.firebaseapp.com",
  projectId: "projetreact-ca9bd",
  storageBucket: "projetreact-ca9bd.firebasestorage.app",
  messagingSenderId: "975622305601",
  appId: "1:975622305601:web:5380017bd3e5a6598ed3c0",
  measurementId: "G-1SPF5SL5PZ",
  databaseURL: "https://projetreact-ca9bd-default-rtdb.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export default app;
