import React, { useState } from "react";
import {
    Box, Card, CardContent, TextField, Button, Typography,
    InputAdornment, IconButton, Alert, Divider, Chip
} from "@mui/material";
import { Visibility, VisibilityOff, ReceiptLong, AdminPanelSettings, AccountCircle } from "@mui/icons-material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const schema = Yup.object({
    email: Yup.string().email("Email invalide").required("Requis"),
    password: Yup.string().min(6, "Minimum 6 caractères").required("Requis"),
});

const LoginPage = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [showPass, setShowPass] = useState(false);
    const [error, setError] = useState("");

    const formik = useFormik({
        initialValues: { email: "", password: "" },
        validationSchema: schema,
        onSubmit: async (values, { setSubmitting }) => {
            setError("");
            try {
                const { role } = await login(values.email, values.password);
                navigate(role === "admin" ? "/admin/dashboard" : "/user/dashboard");
            } catch (e) {
                setError("Email ou mot de passe incorrect");
            }
            setSubmitting(false);
        }
    });

    const fillDemo = (type) => {
        formik.setValues({
            email: type === "admin" ? "admin@demo.com" : "user@demo.com",
            password: type === "admin" ? "admin123" : "user123"
        });
    };

    return (
        <Box sx={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #7c3aed 100%)",
            p: 2
        }}>
            <Card sx={{ maxWidth: 440, width: "100%", borderRadius: 4, overflow: "visible" }}>
                <CardContent sx={{ p: 4 }}>
                    {/* Logo */}
                    <Box sx={{ textAlign: "center", mb: 3 }}>
                        <Box sx={{
                            width: 64, height: 64, borderRadius: 3,
                            background: "linear-gradient(135deg, #1a56db 0%, #7c3aed 100%)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            mx: "auto", mb: 2, boxShadow: "0 8px 24px rgba(26,86,219,0.35)"
                        }}>
                            <ReceiptLong sx={{ color: "white", fontSize: 32 }} />
                        </Box>
                        <Typography variant="h5" fontWeight={700} color="primary.main">
                            FacturaPro
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Application de gestion des factures
                        </Typography>
                    </Box>

                    {/* Demo buttons */}
                    <Box sx={{ display: "flex", gap: 1, mb: 3 }}>
                        <Button fullWidth variant="outlined" size="small" startIcon={<AdminPanelSettings />}
                            onClick={() => fillDemo("admin")} sx={{ borderRadius: 2, fontSize: 12 }}>
                            Démo Admin
                        </Button>
                        <Button fullWidth variant="outlined" size="small" startIcon={<AccountCircle />}
                            onClick={() => fillDemo("user")} sx={{ borderRadius: 2, fontSize: 12 }}>
                            Démo User
                        </Button>
                    </Box>

                    <Divider sx={{ mb: 3 }}><Chip label="Connexion" size="small" /></Divider>

                    {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

                    <form onSubmit={formik.handleSubmit}>
                        <TextField
                            fullWidth label="Email" name="email" type="email"
                            value={formik.values.email} onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={formik.touched.email && Boolean(formik.errors.email)}
                            helperText={formik.touched.email && formik.errors.email}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            fullWidth label="Mot de passe" name="password"
                            type={showPass ? "text" : "password"}
                            value={formik.values.password} onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={formik.touched.password && Boolean(formik.errors.password)}
                            helperText={formik.touched.password && formik.errors.password}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowPass(!showPass)} edge="end">
                                            {showPass ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                )
                            }}
                            sx={{ mb: 3 }}
                        />
                        <Button type="submit" fullWidth variant="contained" size="large"
                            disabled={formik.isSubmitting}
                            sx={{ py: 1.5 }}>
                            {formik.isSubmitting ? "Connexion..." : "Se connecter"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </Box>
    );
};

export default LoginPage;
