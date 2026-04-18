import React, { useEffect, useState } from "react";
import {
    Box, Grid, Card, CardContent, Typography, CircularProgress, Chip
} from "@mui/material";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from "recharts";
import { Receipt, TrendingUp, HourglassEmpty, Cancel, ReceiptLong } from "@mui/icons-material";
import { subscribeFactures } from "../../services/firebaseService";

const COLORS = ["#1a56db", "#059669", "#d97706", "#dc2626"];
const MONTHS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];

const StatCard = ({ title, value, icon, color, sub }) => (
    <Card sx={{ height: "100%" }}>
        <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Box>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>{title}</Typography>
                    <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5, color }}>{value}</Typography>
                    {sub && <Typography variant="caption" color="text.secondary">{sub}</Typography>}
                </Box>
                <Box sx={{
                    width: 48, height: 48, borderRadius: 2, bgcolor: color + "18",
                    display: "flex", alignItems: "center", justifyContent: "center"
                }}>
                    {React.cloneElement(icon, { sx: { color, fontSize: 24 } })}
                </Box>
            </Box>
        </CardContent>
    </Card>
);

const DashboardAdmin = () => {
    const [factures, setFactures] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsub = subscribeFactures((data) => { setFactures(data); setLoading(false); });
        return unsub;
    }, []);

    if (loading) return <Box sx={{ display: "flex", justifyContent: "center", pt: 8 }}><CircularProgress /></Box>;

    const payees = factures.filter(f => f.statut === "Payée");
    const attente = factures.filter(f => f.statut === "En attente");
    const rejetees = factures.filter(f => f.statut === "Rejetée");
    const totalEncaisse = payees.reduce((s, f) => s + Number(f.total_ttc || 0), 0);
    const moyenneParFacture = factures.length ? totalEncaisse / factures.length : 0;

    // Monthly CA data
    const monthlyData = MONTHS.map((month, i) => {
        const ca = payees
            .filter(f => {
                const d = f.date_creation?.split("/");
                return d && parseInt(d[1]) - 1 === i;
            })
            .reduce((s, f) => s + Number(f.total_ttc || 0), 0);
        return { month, ca };
    });

    const pieData = [
        { name: "Payées", value: payees.length },
        { name: "En attente", value: attente.length },
        { name: "Rejetées", value: rejetees.length },
        { name: "Non validées", value: factures.filter(f => !f.validated_by_admin).length },
    ].filter(d => d.value > 0);

    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h5" fontWeight={700}>Tableau de Bord — Administration</Typography>
                <Typography variant="body2" color="text.secondary">Vue globale de toutes les factures</Typography>
            </Box>

            {/* KPIs */}
            <Grid container spacing={3} mb={4}>
                <Grid item xs={12} sm={6} md={2.4}>
                    <StatCard title="Total Factures" value={factures.length} icon={<Receipt />} color="#1a56db" />
                </Grid>
                <Grid item xs={12} sm={6} md={2.4}>
                    <StatCard title="CA Encaissé" value={`${(totalEncaisse / 1000).toFixed(1)}k DH`}
                        icon={<TrendingUp />} color="#059669" sub="Factures payées" />
                </Grid>
                <Grid item xs={12} sm={6} md={2.4}>
                    <StatCard title="En attente" value={attente.length} icon={<HourglassEmpty />} color="#d97706" />
                </Grid>
                <Grid item xs={12} sm={6} md={2.4}>
                    <StatCard title="Rejetées" value={rejetees.length} icon={<Cancel />} color="#dc2626" />
                </Grid>
                <Grid item xs={12} sm={6} md={2.4}>
                    <StatCard title="Moyenne/Facture" value={`${moyenneParFacture.toFixed(0)} DH`}
                        icon={<ReceiptLong />} color="#7c3aed" sub="sur factures payées" />
                </Grid>
            </Grid>

            {/* Charts */}
            <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" fontWeight={600} mb={3}>CA Mensuel (DH)</Typography>
                            <ResponsiveContainer width="100%" height={280}>
                                <BarChart data={monthlyData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                                    <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                                    <Tooltip formatter={(v) => [`${v.toLocaleString("fr-FR")} DH`, "CA"]} />
                                    <Bar dataKey="ca" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
                                    <defs>
                                        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#1a56db" />
                                            <stop offset="100%" stopColor="#7c3aed" />
                                        </linearGradient>
                                    </defs>
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card sx={{ height: "100%" }}>
                        <CardContent>
                            <Typography variant="h6" fontWeight={600} mb={3}>Répartition des statuts</Typography>
                            {pieData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={240}>
                                    <PieChart>
                                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                                            paddingAngle={4} dataKey="value" label={({ name, percent }) =>
                                                `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                                            {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                        </Pie>
                                        <Legend iconType="circle" iconSize={10} />
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: 240 }}>
                                    <Typography color="text.secondary">Aucune donnée</Typography>
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default DashboardAdmin;
