import React, { useEffect, useState } from "react";
import {
    Box, Typography, Button, Card, CardContent, Grid, TextField,
    MenuItem, Dialog, DialogTitle, DialogContent, DialogActions,
    IconButton, Chip, Select, InputLabel, FormControl, Divider,
    Table, TableHead, TableRow, TableCell, TableBody, TableContainer,
    Paper, Tooltip, Alert
} from "@mui/material";
import { Add, Delete, PictureAsPdf, Visibility, Receipt } from "@mui/icons-material";
import { subscribeFactures, deleteFacture, getClients } from "../../services/firebaseService";
import { generateFacturePDF } from "../../utils/pdfGenerator";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const STATUT_COLORS = { "En attente": "warning", "Payée": "success", "Rejetée": "error" };

const FacturesPage = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [factures, setFactures] = useState([]);
    const [clients, setClients] = useState([]);
    const [filterStatut, setFilterStatut] = useState("Tous");
    const [deleting, setDeleting] = useState(null);
    const [viewFacture, setViewFacture] = useState(null);

    useEffect(() => {
        const unsub = subscribeFactures((data) => {
            setFactures(data.filter(f => f.created_by === currentUser?.uid));
        });
        getClients().then(setClients);
        return unsub;
    }, [currentUser]);

    const getClient = (id) => clients.find(c => c.id === id);

    const filtered = filterStatut === "Tous"
        ? factures
        : factures.filter(f => f.statut === filterStatut);

    const handleDelete = async () => {
        await deleteFacture(deleting.id);
        setDeleting(null);
    };

    const handlePDF = (f) => {
        const client = getClient(f.client_id);
        generateFacturePDF(f, client);
    };

    return (
        <Box>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
                <Box>
                    <Typography variant="h5" fontWeight={700}>Factures</Typography>
                    <Typography variant="body2" color="text.secondary">{factures.length} facture(s)</Typography>
                </Box>
                <Button variant="contained" startIcon={<Add />} onClick={() => navigate("/user/factures/create")}>
                    Nouvelle facture
                </Button>
            </Box>

            {/* Filters */}
            <Card sx={{ mb: 3 }}>
                <CardContent sx={{ display: "flex", gap: 2, flexWrap: "wrap", py: "12px !important" }}>
                    {["Tous", "En attente", "Payée", "Rejetée"].map((s) => (
                        <Chip key={s} label={s} onClick={() => setFilterStatut(s)}
                            color={filterStatut === s ? "primary" : "default"}
                            variant={filterStatut === s ? "filled" : "outlined"}
                            sx={{ cursor: "pointer" }}
                        />
                    ))}
                </CardContent>
            </Card>

            <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: "grey.50" }}>
                            <TableCell fontWeight="bold">N° Facture</TableCell>
                            <TableCell>Client</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell align="right">Total TTC</TableCell>
                            <TableCell>Statut</TableCell>
                            <TableCell>Dépôt</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filtered.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                                    <Typography color="text.secondary">Aucune facture</Typography>
                                </TableCell>
                            </TableRow>
                        ) : filtered.map((f) => {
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
                                        <Chip label={f.statut} color={STATUT_COLORS[f.statut] || "default"} size="small" />
                                    </TableCell>
                                    <TableCell>{f.date_depot || "—"}</TableCell>
                                    <TableCell align="center">
                                        <Tooltip title="Aperçu"><IconButton size="small" onClick={() => setViewFacture(f)} color="primary"><Visibility /></IconButton></Tooltip>
                                        <Tooltip title="Télécharger PDF"><IconButton size="small" onClick={() => handlePDF(f)} color="success"><PictureAsPdf /></IconButton></Tooltip>
                                        <Tooltip title="Supprimer"><IconButton size="small" onClick={() => setDeleting(f)} color="error"><Delete /></IconButton></Tooltip>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* View Dialog */}
            <Dialog open={Boolean(viewFacture)} onClose={() => setViewFacture(null)} fullWidth maxWidth="sm">
                <DialogTitle fontWeight={700}><Receipt sx={{ mr: 1 }} />Facture {viewFacture?.numero}</DialogTitle>
                <DialogContent>
                    {viewFacture && (
                        <Box>
                            <Grid container spacing={2} mb={2}>
                                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Client</Typography><br /><Typography fontWeight={600}>{getClient(viewFacture.client_id)?.nom}</Typography></Grid>
                                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Date</Typography><br /><Typography>{viewFacture.date_creation}</Typography></Grid>
                                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Total HT</Typography><br /><Typography>{Number(viewFacture.total_ht).toLocaleString("fr-FR")} DH</Typography></Grid>
                                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Total TTC</Typography><br /><Typography fontWeight={700} color="primary">{Number(viewFacture.total_ttc).toLocaleString("fr-FR")} DH</Typography></Grid>
                                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Date dépôt</Typography><br /><Typography>{viewFacture.date_depot || "—"}</Typography></Grid>
                                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Virement</Typography><br /><Typography>{viewFacture.type_virement || "—"}</Typography></Grid>
                            </Grid>
                            <Divider sx={{ my: 1 }} />
                            <Typography variant="subtitle2" mb={1}>Articles ({viewFacture.articles?.length || 0})</Typography>
                            {viewFacture.articles?.map((a, i) => (
                                <Box key={i} sx={{ display: "flex", justifyContent: "space-between", py: 0.5 }}>
                                    <Typography variant="body2">{a.designation} × {a.quantite}</Typography>
                                    <Typography variant="body2" fontWeight={600}>{Number(a.total_ligne).toLocaleString("fr-FR")} DH</Typography>
                                </Box>
                            ))}
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setViewFacture(null)}>Fermer</Button>
                    <Button variant="contained" startIcon={<PictureAsPdf />}
                        onClick={() => { handlePDF(viewFacture); setViewFacture(null); }}>
                        Télécharger PDF
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirm */}
            <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)}>
                <DialogTitle>Supprimer la facture</DialogTitle>
                <DialogContent>
                    <Alert severity="warning">Supprimer <strong>{deleting?.numero}</strong> ? Cette action est irréversible.</Alert>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleting(null)}>Annuler</Button>
                    <Button onClick={handleDelete} color="error" variant="contained">Supprimer</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default FacturesPage;
