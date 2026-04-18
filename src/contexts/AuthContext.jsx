import React, { createContext, useContext, useState, useEffect } from "react";
import { auth } from "../firebase";
import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    createUserWithEmailAndPassword
} from "firebase/auth";
import { getDatabase, ref, set, get } from "firebase/database";

const AuthContext = createContext();

// Demo accounts seeded in Firebase Realtime DB under /users
const DEFAULT_ROLES = {
    "admin@demo.com": "admin",
    "user@demo.com": "user"
};

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [loading, setLoading] = useState(true);

    const getRole = async (uid, email) => {
        const db = getDatabase();
        try {
            const snap = await get(ref(db, `users/${uid}/role`));
            if (snap.exists()) return snap.val();
        } catch { }
        // Fallback to email-based role
        return DEFAULT_ROLES[email] || "user";
    };

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, async (user) => {
            if (user) {
                const role = await getRole(user.uid, user.email);
                setCurrentUser(user);
                setUserRole(role);
            } else {
                setCurrentUser(null);
                setUserRole(null);
            }
            setLoading(false);
        });
        return unsub;
    }, []);

    const login = async (email, password) => {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        const role = await getRole(cred.user.uid, email);
        // Persist role in DB
        const db = getDatabase();
        await set(ref(db, `users/${cred.user.uid}`), { email, role });
        setUserRole(role);
        return { user: cred.user, role };
    };

    const register = async (email, password, role = "user") => {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const db = getDatabase();
        await set(ref(db, `users/${cred.user.uid}`), { email, role });
        return cred.user;
    };

    const logout = () => signOut(auth);

    return (
        <AuthContext.Provider value={{ currentUser, userRole, login, logout, register, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
