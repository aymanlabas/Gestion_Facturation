// Run this script once in browser console to create Firebase demo accounts
// Or use the /setup route in the app

import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { getDatabase, ref, set } from "firebase/database";

const firebaseConfig = {
    apiKey: "AIzaSyBMvlg-4tttNB5Mm7UDgMVrT0izKW46mnU",
    authDomain: "projetreact-ca9bd.firebaseapp.com",
    projectId: "projetreact-ca9bd",
    storageBucket: "projetreact-ca9bd.firebasestorage.app",
    messagingSenderId: "975622305601",
    appId: "1:975622305601:web:5380017bd3e5a6598ed3c0",
    databaseURL: "https://projetreact-ca9bd-default-rtdb.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const accounts = [
    { email: "admin@demo.com", password: "admin123", role: "admin" },
    { email: "user@demo.com", password: "user123", role: "user" }
];

(async () => {
    for (const acc of accounts) {
        try {
            const cred = await createUserWithEmailAndPassword(auth, acc.email, acc.password);
            await set(ref(db, `users/${cred.user.uid}`), { email: acc.email, role: acc.role });
            console.log(`✅ Created: ${acc.email} (${acc.role})`);
        } catch (e) {
            if (e.code === "auth/email-already-in-use") {
                console.log(`ℹ️ Already exists: ${acc.email}`);
            } else {
                console.error(`❌ Error for ${acc.email}:`, e.message);
            }
        }
    }
    console.log("Setup complete!");
})();
