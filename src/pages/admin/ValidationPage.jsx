import React, { useEffect, useState } from "react";
import {
    Box, Typography, Card, CardContent, Chip, Button, Grid,
    Table, TableHead, TableRow, TableCell, TableBody, Paper, TableContainer,
    Dialog, DialogTitle, DialogContent, DialogActions, Alert, IconButton, Tooltip,
    TextField
} from "@mui/material";
import { CheckCircle, Cancel, Visibility } from "@mui/icons-material";
import { subscribeFactures, updateFacture, getClients } from "../../services/firebaseService";
import { useAuth } from "../../contexts/AuthContext";

const ValidationPage = () => {
    const { currentUser } = useAuth();
    const [factures, setFactures] = useState([]);
    const [clients, setClients] = useState([]);
    const [viewFacture, setViewFacture] = useState(null);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const unsub = subscribeFactures(setFactures);
        getClients().then(setClients);
        return unsub;
    }, []);

    const getClient = (id) => clients.find(c => c.id === id);

    const handleValidate = async (f) => {
        await updateFacture(f.id, {
            statut: "Payée", validated_by_admin: true, validated_by: currentUser?.email,
            validated_at: new Date().toLocaleDateString("fr-FR")
        });
    };

    const handleReject = async (f) => {
        await updateFacture(f.id, {
            statut: "Rejetée", validated_by_admin: false, rejected_by: currentUser?.email,
            rejected_at: new Date().toLocaleDateString("fr-FR")
        });
    };

    const pending = factures.filter(f => !f.validated_by_admin && f.statut !== "Rejetée");

    const filtered = factures.filter(f =>
        f.numero?.toLowerCase().includes(search.toLowerCase()) ||
        getClient(f.client_id)?.nom?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h5" fontWeight={700}>Validation des Factures</Typography>
                <Typography variant="body2" color="text.secondary">
                    {pending.length} facture(s) en attente de validation
                </Typography>
            </Box>

            {/* Summary Cards */}
            <Grid container spacing={2} mb={3}>
                <Grid item xs={12} sm={4}>
                    <Card sx={{ bgcolor: "#fff7ed", border: "1px solid #fed7aa" }}>
                        <CardContent sx={{ py: "12px !important" }}>
                            <Typography variant="body2" color="warning.dark" fontWeight={600}>En attente</Typography>
                            <Typography variant="h4" fontWeight={700} color="warning.main">{pending.length}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card sx={{ bgcolor: "#f0fdf4", border: "1px solid #bbf7d0" }}>
                        <CardContent sx={{ py: "12px !important" }}>
                            <Typography variant="body2" color="success.dark" fontWeight={600}>Validées</Typography>
                            <Typography variant="h4" fontWeight={700} color="success.main">
                                {factures.filter(f => f.validated_by_admin).length}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card sx={{ bgcolor: "#fef2f2", border: "1px solid #fecaca" }}>
                        <CardContent sx={{ py: "12px !important" }}>
                            <Typography variant="body2" color="error.dark" fontWeight={600}>Rejetées</Typography>
                            <Typography variant="h4" fontWeight={700} color="error.main">
                                {factures.filter(f => f.statut === "Rejetée").length}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <TextField fullWidth placeholder="Rechercher par numéro ou client..."
                value={search} onChange={e => setSearch(e.target.value)} sx={{ mb: 2, bgcolor: "white", borderRadius: 2 }} />

            <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: "grey.50" }}>
                            <TableCell>N° Facture</TableCell>
                            <TableCell>Client</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell align="right">Total TTC</TableCell>
                            <TableCell>Statut</TableCell>
                            <TableCell>Validé par</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filtered.map((f) => {
                            const client = getClient(f.client_id);
                            return (
                                <TableRow key={f.id} hover>
                                    <TableCell><Typography fontWeight={600}>{f.numero}</Typography></TableCell>
                                    <TableCell>{client?.nom || "—"}</TableCell>
                                    <TableCell>{f.date_creation}</TableCell>
                                    <TableCell align="right">
                                        <Typography fontWeight={600}>{Number(f.total_ttc).toLocaleString("fr-FR")} DH</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip label={f.statut} size="small"
                                            color={f.statut === "Payée" ? "success" : f.statut === "Rejetée" ? "error" : "warning"} />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="caption" color="text.secondary">
                                            {f.validated_by || f.rejected_by || "—"}
                                        </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Tooltip title="Aperçu"><IconButton size="small" color="primary" onClick={() => setViewFacture(f)}><Visibility /></IconButton></Tooltip>
                                        {!f.validated_by_admin && f.statut !== "Rejetée" && (
                                            <>
                                                <Tooltip title="Valider">
                                                    <IconButton size="small" color="success" onClick={() => handleValidate(f)}><CheckCircle /></IconButton>
                                                </Tooltip>
                                                <Tooltip title="Rejeter">
                                                    <IconButton size="small" color="error" onClick={() => handleReject(f)}><Cancel /></IconButton>
                                                </Tooltip>
                                            </>
                                        )}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* View Dialog */}
            <Dialog open={Boolean(viewFacture)} onClose={() => setViewFacture(null)} fullWidth maxWidth="sm">
                <DialogTitle fontWeight={700}>Détail — {viewFacture?.numero}</DialogTitle>
                <DialogContent>
                    {viewFacture && (
                        <Box>
                            <Grid container spacing={2} mb={2}>
                                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Client</Typography><br /><Typography fontWeight={600}>{getClient(viewFacture.client_id)?.nom || "—"}</Typography></Grid>
                                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Méthode</Typography><br /><Typography>{viewFacture.methode}</Typography></Grid>
                                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Total HT</Typography><br /><Typography>{Number(viewFacture.total_ht).toLocaleString("fr-FR")} DH</Typography></Grid>
                                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Total TTC</Typography><br /><Typography fontWeight={700} color="primary">{Number(viewFacture.total_ttc).toLocaleString("fr-FR")} DH</Typography></Grid>
                                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Date dépôt</Typography><br /><Typography>{viewFacture.date_depot || "—"}</Typography></Grid>
                                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Virement</Typography><br /><Typography>{viewFacture.type_virement || "—"}</Typography></Grid>
                            </Grid>
                            <Alert severity={viewFacture.validated_by_admin ? "success" : viewFacture.statut === "Rejetée" ? "error" : "warning"}>
                                {viewFacture.validated_by_admin
                                    ? `Validée par ${viewFacture.validated_by} le ${viewFacture.validated_at}`
                                    : viewFacture.statut === "Rejetée"
                                        ? `Rejetée par ${viewFacture.rejected_by}`
                                        : "En attente de validation"}
                            </Alert>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setViewFacture(null)}>Fermer</Button>
                    {viewFacture && !viewFacture.validated_by_admin && viewFacture.statut !== "Rejetée" && (
                        <>
                            <Button color="error" startIcon={<Cancel />}
                                onClick={() => { handleReject(viewFacture); setViewFacture(null); }}>Rejeter</Button>
                            <Button variant="contained" color="success" startIcon={<CheckCircle />}
                                onClick={() => { handleValidate(viewFacture); setViewFacture(null); }}>Valider</Button>
                        </>
                    )}
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ValidationPage;
