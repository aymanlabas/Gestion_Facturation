import { db } from "../firebase";
import {
    ref, push, set, get, update, remove, onValue, off
} from "firebase/database";

// ── CLIENTS ──────────────────────────────────────────────────────────────────
export const addClient = async (client) => {
    const clientsRef = ref(db, "clients");
    const newRef = push(clientsRef);
    await set(newRef, { ...client, id: newRef.key });
    return newRef.key;
};

export const getClients = async () => {
    const snapshot = await get(ref(db, "clients"));
    if (!snapshot.exists()) return [];
    return Object.values(snapshot.val());
};

export const updateClient = async (id, data) => {
    await update(ref(db, `clients/${id}`), data);
};

export const deleteClient = async (id) => {
    await remove(ref(db, `clients/${id}`));
};

export const subscribeClients = (callback) => {
    const r = ref(db, "clients");
    onValue(r, (snap) => {
        callback(snap.exists() ? Object.values(snap.val()) : []);
    });
    return () => off(r);
};

// ── FACTURES ─────────────────────────────────────────────────────────────────
export const addFacture = async (facture) => {
    const facturesRef = ref(db, "factures");
    const newRef = push(facturesRef);
    await set(newRef, { ...facture, id: newRef.key });
    return newRef.key;
};

export const getFactures = async () => {
    const snapshot = await get(ref(db, "factures"));
    if (!snapshot.exists()) return [];
    return Object.values(snapshot.val());
};

export const updateFacture = async (id, data) => {
    await update(ref(db, `factures/${id}`), data);
};

export const deleteFacture = async (id) => {
    await remove(ref(db, `factures/${id}`));
};

export const subscribeFactures = (callback) => {
    const r = ref(db, "factures");
    onValue(r, (snap) => {
        callback(snap.exists() ? Object.values(snap.val()) : []);
    });
    return () => off(r);
};
