import React, { useEffect, useState } from "react";
import {
    Box, Grid, Card, CardContent, Typography, Chip, CircularProgress
} from "@mui/material";
import { Receipt, CheckCircle, HourglassEmpty, Cancel, TrendingUp } from "@mui/icons-material";
import { subscribeFactures } from "../../services/firebaseService";
import { useAuth } from "../../contexts/AuthContext";

const StatCard = ({ title, value, icon, color, subtitle }) => (
    <Card sx={{ height: "100%", position: "relative", overflow: "visible" }}>
        <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                <Box>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>{title}</Typography>
                    <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5, color }}>{value}</Typography>
                    {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
                </Box>
                <Box sx={{
                    width: 48, height: 48, borderRadius: 2,
                    bgcolor: color + "18", display: "flex", alignItems: "center", justifyContent: "center"
                }}>
                    {React.cloneElement(icon, { sx: { color, fontSize: 24 } })}
                </Box>
            </Box>
        </CardContent>
    </Card>
);

const DashboardUser = () => {
    const { currentUser } = useAuth();
    const [factures, setFactures] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsub = subscribeFactures((data) => {
            setFactures(data.filter(f => f.created_by === currentUser?.uid));
            setLoading(false);
        });
        return unsub;
    }, [currentUser]);

    const payees = factures.filter(f => f.statut === "Payée");
    const attente = factures.filter(f => f.statut === "En attente");
    const rejetees = factures.filter(f => f.statut === "Rejetée");
    const totalEncaisse = payees.reduce((s, f) => s + Number(f.total_ttc || 0), 0);

    if (loading) return <Box sx={{ display: "flex", justifyContent: "center", pt: 8 }}><CircularProgress /></Box>;

    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h5" fontWeight={700}>Mon Tableau de Bord</Typography>
                <Typography variant="body2" color="text.secondary">
                    Bienvenue, {currentUser?.email} — voici le résumé de votre activité
                </Typography>
            </Box>

            <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Mes Factures" value={factures.length} icon={<Receipt />}
                        color="#1a56db" subtitle="Total créées" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Encaissé" value={`${totalEncaisse.toLocaleString("fr-FR")} DH`}
                        icon={<TrendingUp />} color="#059669" subtitle="Factures payées" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="En attente" value={attente.length} icon={<HourglassEmpty />}
                        color="#d97706" subtitle="À valider" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Rejetées" value={rejetees.length} icon={<Cancel />}
                        color="#dc2626" subtitle="Non validées" />
                </Grid>
            </Grid>

            {/* Recent Invoices */}
            <Card sx={{ mt: 3 }}>
                <CardContent>
                    <Typography variant="h6" fontWeight={600} mb={2}>Dernières factures</Typography>
                    {factures.length === 0 ? (
                        <Typography color="text.secondary" textAlign="center" py={4}>
                            Aucune facture. Créez votre première facture !
                        </Typography>
                    ) : (
                        factures.slice(0, 5).map((f) => (
                            <Box key={f.id} sx={{
                                display: "flex", alignItems: "center", justifyContent: "space-between",
                                p: 1.5, borderRadius: 2, mb: 1,
                                border: "1px solid rgba(0,0,0,0.06)",
                                "&:hover": { bgcolor: "grey.50" }
                            }}>
                                <Box>
                                    <Typography variant="body2" fontWeight={600}>{f.numero}</Typography>
                                    <Typography variant="caption" color="text.secondary">{f.date_creation}</Typography>
                                </Box>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                                    <Typography variant="body2" fontWeight={600}>{Number(f.total_ttc).toLocaleString("fr-FR")} DH</Typography>
                                    <Chip
                                        label={f.statut} size="small"
                                        color={f.statut === "Payée" ? "success" : f.statut === "Rejetée" ? "error" : "warning"}
                                    />
                                </Box>
                            </Box>
                        ))
                    )}
                </CardContent>
            </Card>
        </Box>
    );
};

export default DashboardUser;
