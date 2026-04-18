import React, { useState } from "react";
import { Box, Card, CardContent, Typography, Button, Alert, CircularProgress, List, ListItem, ListItemIcon, ListItemText } from "@mui/material";
import { CheckCircle, Error as ErrorIcon, ReceiptLong } from "@mui/icons-material";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, set } from "firebase/database";
import { auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";

const ACCOUNTS = [
    { email: "admin@demo.com", password: "admin123", role: "admin" },
    { email: "user@demo.com", password: "user123", role: "user" }
];

const SetupPage = () => {
    const [log, setLog] = useState([]);
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);
    const navigate = useNavigate();

    const handleSetup = async () => {
        setLoading(true);
        setLog([]);
        for (const acc of ACCOUNTS) {
            try {
                const cred = await createUserWithEmailAndPassword(auth, acc.email, acc.password);
                await set(ref(db, `users/${cred.user.uid}`), { email: acc.email, role: acc.role });
                setLog(prev => [...prev, { ok: true, msg: `Créé : ${acc.email} (${acc.role})` }]);
            } catch (e) {
                const msg = e.code === "auth/email-already-in-use"
                    ? `Existe déjà : ${acc.email}`
                    : `Erreur : ${acc.email} — ${e.message}`;
                setLog(prev => [...prev, { ok: e.code === "auth/email-already-in-use", msg }]);
            }
        }
        setLoading(false);
        setDone(true);
    };

    return (
        <Box sx={{
            minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
            background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #7c3aed 100%)", p: 2
        }}>
            <Card sx={{ maxWidth: 480, width: "100%", borderRadius: 4 }}>
                <CardContent sx={{ p: 4 }}>
                    <Box sx={{ textAlign: "center", mb: 3 }}>
                        <Box sx={{
                            width: 64, height: 64, borderRadius: 3,
                            background: "linear-gradient(135deg, #1a56db 0%, #7c3aed 100%)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            mx: "auto", mb: 2
                        }}>
                            <ReceiptLong sx={{ color: "white", fontSize: 32 }} />
                        </Box>
                        <Typography variant="h5" fontWeight={700} color="primary.main">Configuration initiale</Typography>
                        <Typography variant="body2" color="text.secondary" mt={1}>
                            Créez les comptes Firebase de démonstration pour tester l'application.
                        </Typography>
                    </Box>

                    <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                        <Typography variant="body2">
                            <strong>Admin :</strong> admin@demo.com / admin123<br />
                            <strong>User :</strong> user@demo.com / user123
                        </Typography>
                    </Alert>

                    {log.length > 0 && (
                        <List dense sx={{ mb: 2 }}>
                            {log.map((l, i) => (
                                <ListItem key={i} sx={{ py: 0.5 }}>
                                    <ListItemIcon sx={{ minWidth: 32 }}>
                                        {l.ok ? <CheckCircle color="success" fontSize="small" /> : <ErrorIcon color="error" fontSize="small" />}
                                    </ListItemIcon>
                                    <ListItemText primary={l.msg} primaryTypographyProps={{ fontSize: 13 }} />
                                </ListItem>
                            ))}
                        </List>
                    )}

                    {!done ? (
                        <Button fullWidth variant="contained" size="large" onClick={handleSetup} disabled={loading} sx={{ py: 1.5 }}>
                            {loading ? <CircularProgress size={24} color="inherit" /> : "Créer les comptes de démo"}
                        </Button>
                    ) : (
                        <Button fullWidth variant="contained" size="large" onClick={() => navigate("/login")} sx={{ py: 1.5 }}>
                            Aller à la page de connexion
                        </Button>
                    )}
                </CardContent>
            </Card>
        </Box>
    );
};

export default SetupPage;
