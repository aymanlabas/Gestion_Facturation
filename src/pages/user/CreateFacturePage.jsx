import React, { useEffect, useState } from "react";
import {
    Box, Typography, Card, CardContent, Grid, TextField, MenuItem,
    Button, FormControl, InputLabel, Select, Divider, IconButton,
    Table, TableHead, TableRow, TableCell, TableBody, Paper,
    Tooltip, Alert, Stepper, Step, StepLabel, Chip
} from "@mui/material";
import { Add, Delete, Save, PictureAsPdf, ArrowBack } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { addFacture, getClients } from "../../services/firebaseService";
import { getArticles, getCategories } from "../../services/jsonService";
import { generateFacturePDF } from "../../utils/pdfGenerator";
import { useAuth } from "../../contexts/AuthContext";

const METHODES = [
    { value: "simple", label: "Méthode 1 – HT + TVA simple" },
    { value: "remise_ligne", label: "Méthode 2 – Remise par ligne" },
    { value: "remise_globale", label: "Méthode 3 – Remise globale" },
    { value: "categorie", label: "Méthode 4 – TVA par catégorie" },
];

const TVA_CAT = { Informatique: 20, Services: 10, Formation: 0 };

const emptyLigne = { article_id: "", designation: "", categorie: "", prix_unitaire: 0, quantite: 1, remise: 0, tva: 20, total_ligne: 0 };

const CreateFacturePage = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [clients, setClients] = useState([]);
    const [articles, setArticles] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const [form, setForm] = useState({
        client_id: "", methode: "simple", tva_globale: 20,
        remise_globale_pct: 0, date_depot: "", date_encaissement: "",
        type_virement: "", statut: "En attente"
    });
    const [lignes, setLignes] = useState([{ ...emptyLigne }]);

    useEffect(() => {
        getClients().then(setClients);
        getArticles().then(setArticles);
        getCategories().then(setCategories);
    }, []);

    // ── Calculations ─────────────────────────────────────────────────────────
    const calcLigne = (l) => {
        const base = Number(l.quantite) * Number(l.prix_unitaire);
        if (form.methode === "remise_ligne") {
            return base * (1 - Number(l.remise) / 100);
        }
        return base;
    };

    const getTVA = (l) => {
        if (form.methode === "categorie") return TVA_CAT[l.categorie] ?? 0;
        return Number(form.tva_globale);
    };

    const totalHT = lignes.reduce((s, l) => s + calcLigne(l), 0);

    const totalTTC = (() => {
        if (form.methode === "remise_globale") {
            const afterRemise = totalHT * (1 - Number(form.remise_globale_pct) / 100);
            return afterRemise * (1 + Number(form.tva_globale) / 100);
        }
        if (form.methode === "categorie") {
            return lignes.reduce((s, l) => {
                const base = calcLigne(l);
                return s + base * (1 + getTVA(l) / 100);
            }, 0);
        }
        return totalHT * (1 + Number(form.tva_globale) / 100);
    })();

    const tva = totalTTC - (form.methode === "remise_globale"
        ? totalHT * (1 - Number(form.remise_globale_pct) / 100)
        : totalHT);

    const remiseGlobale = form.methode === "remise_globale"
        ? totalHT * Number(form.remise_globale_pct) / 100 : 0;

    // ── Article Select ────────────────────────────────────────────────────────
    const handleArticleSelect = (idx, articleId) => {
        const art = articles.find(a => String(a.id) === String(articleId));
        const cat = categories.find(c => c.id === art?.categorie_id);
        setLignes(prev => prev.map((l, i) => i !== idx ? l : {
            ...l, article_id: articleId,
            designation: art?.designation || "",
            prix_unitaire: art?.prix_unitaire || 0,
            categorie: cat?.nom || "",
            tva: TVA_CAT[cat?.nom] ?? 20,
            total_ligne: calcLigne({ ...l, prix_unitaire: art?.prix_unitaire || 0 })
        }));
    };

    const updateLigne = (idx, field, value) => {
        setLignes(prev => prev.map((l, i) => {
            if (i !== idx) return l;
            const updated = { ...l, [field]: value };
            return { ...updated, total_ligne: calcLigne(updated) };
        }));
    };

    const addLigne = () => setLignes(prev => [...prev, { ...emptyLigne }]);
    const removeLigne = (idx) => setLignes(prev => prev.filter((_, i) => i !== idx));

    // ── Submit ────────────────────────────────────────────────────────────────
    const handleSubmit = async () => {
        if (!form.client_id || lignes.some(l => !l.article_id)) {
            alert("Veuillez sélectionner un client et au moins un article.");
            return;
        }
        setLoading(true);
        const numero = `FAC-${Date.now()}`;
        const facture = {
            numero, date_creation: new Date().toLocaleDateString("fr-FR"),
            client_id: form.client_id, methode: form.methode,
            articles: lignes.map(l => ({ ...l, total_ligne: calcLigne(l) })),
            total_ht: totalHT, tva, total_ttc: totalTTC,
            taux_tva: form.tva_globale, remise_globale: remiseGlobale,
            taux_remise_globale: form.remise_globale_pct,
            date_depot: form.date_depot, date_encaissement: form.date_encaissement,
            type_virement: form.type_virement, statut: form.statut,
            validated_by_admin: false, created_by: currentUser?.uid
        };
        await addFacture(facture);
        setLoading(false);
        setSuccess(true);
        setTimeout(() => navigate("/user/factures"), 1500);
    };

    const handleDownloadPDF = async () => {
        await handleSubmit();
        // PDF will be generated after save
    };

    const client = clients.find(c => c.id === form.client_id);

    return (
        <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
                <IconButton onClick={() => navigate("/user/factures")}><ArrowBack /></IconButton>
                <Box>
                    <Typography variant="h5" fontWeight={700}>Nouvelle Facture</Typography>
                    <Typography variant="body2" color="text.secondary">Remplissez les informations ci-dessous</Typography>
                </Box>
            </Box>

            {success && <Alert severity="success" sx={{ mb: 2 }}>Facture enregistrée avec succès !</Alert>}

            <Grid container spacing={3}>
                {/* Left panel */}
                <Grid item xs={12} md={8}>
                    {/* Client + Méthode */}
                    <Card sx={{ mb: 3 }}>
                        <CardContent>
                            <Typography variant="h6" fontWeight={600} mb={2}>Informations générales</Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel>Client *</InputLabel>
                                        <Select value={form.client_id} label="Client *"
                                            onChange={e => setForm(f => ({ ...f, client_id: e.target.value }))}>
                                            {clients.map(c => <MenuItem key={c.id} value={c.id}>{c.nom}</MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel>Méthode de facturation</InputLabel>
                                        <Select value={form.methode} label="Méthode de facturation"
                                            onChange={e => setForm(f => ({ ...f, methode: e.target.value }))}>
                                            {METHODES.map(m => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                {form.methode !== "categorie" && (
                                    <Grid item xs={12} sm={6}>
                                        <TextField fullWidth size="small" label="TVA globale (%)" type="number"
                                            value={form.tva_globale}
                                            onChange={e => setForm(f => ({ ...f, tva_globale: e.target.value }))} />
                                    </Grid>
                                )}
                                {form.methode === "remise_globale" && (
                                    <Grid item xs={12} sm={6}>
                                        <TextField fullWidth size="small" label="Remise globale (%)" type="number"
                                            value={form.remise_globale_pct}
                                            onChange={e => setForm(f => ({ ...f, remise_globale_pct: e.target.value }))} />
                                    </Grid>
                                )}
                            </Grid>
                        </CardContent>
                    </Card>

                    {/* Articles */}
                    <Card sx={{ mb: 3 }}>
                        <CardContent>
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                                <Typography variant="h6" fontWeight={600}>Articles</Typography>
                                <Button size="small" startIcon={<Add />} onClick={addLigne} variant="outlined">
                                    Ajouter une ligne
                                </Button>
                            </Box>
                            <Box sx={{ overflowX: "auto" }}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: "grey.50" }}>
                                            <TableCell>Article</TableCell>
                                            <TableCell>Qté</TableCell>
                                            <TableCell>Prix HT</TableCell>
                                            {(form.methode === "remise_ligne") && <TableCell>Remise %</TableCell>}
                                            {form.methode === "categorie" && <TableCell>TVA</TableCell>}
                                            <TableCell align="right">Total HT</TableCell>
                                            <TableCell />
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {lignes.map((l, idx) => (
                                            <TableRow key={idx}>
                                                <TableCell sx={{ minWidth: 180 }}>
                                                    <Select size="small" fullWidth value={l.article_id}
                                                        onChange={e => handleArticleSelect(idx, e.target.value)}
                                                        displayEmpty>
                                                        <MenuItem value="" disabled>Choisir...</MenuItem>
                                                        {articles.map(a => <MenuItem key={a.id} value={String(a.id)}>{a.designation}</MenuItem>)}
                                                    </Select>
                                                </TableCell>
                                                <TableCell>
                                                    <TextField size="small" type="number" sx={{ width: 70 }}
                                                        value={l.quantite}
                                                        onChange={e => updateLigne(idx, "quantite", e.target.value)} />
                                                </TableCell>
                                                <TableCell>
                                                    <TextField size="small" type="number" sx={{ width: 90 }}
                                                        value={l.prix_unitaire}
                                                        onChange={e => updateLigne(idx, "prix_unitaire", e.target.value)} />
                                                </TableCell>
                                                {form.methode === "remise_ligne" && (
                                                    <TableCell>
                                                        <TextField size="small" type="number" sx={{ width: 70 }}
                                                            value={l.remise}
                                                            onChange={e => updateLigne(idx, "remise", e.target.value)} />
                                                    </TableCell>
                                                )}
                                                {form.methode === "categorie" && (
                                                    <TableCell>
                                                        <Chip label={`${getTVA(l)}%`} size="small" color="primary" variant="outlined" />
                                                    </TableCell>
                                                )}
                                                <TableCell align="right">
                                                    <Typography fontWeight={600}>{calcLigne(l).toFixed(2)} DH</Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <IconButton size="small" color="error" onClick={() => removeLigne(idx)}
                                                        disabled={lignes.length === 1}>
                                                        <Delete fontSize="small" />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </Box>
                        </CardContent>
                    </Card>

                    {/* Suivi */}
                    <Card>
                        <CardContent>
                            <Typography variant="h6" fontWeight={600} mb={2}>Suivi du paiement</Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <TextField fullWidth size="small" label="Date de dépôt" type="date"
                                        InputLabelProps={{ shrink: true }} value={form.date_depot}
                                        onChange={e => setForm(f => ({ ...f, date_depot: e.target.value }))} />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField fullWidth size="small" label="Date d'encaissement" type="date"
                                        InputLabelProps={{ shrink: true }} value={form.date_encaissement}
                                        onChange={e => setForm(f => ({ ...f, date_encaissement: e.target.value }))} />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel>Type de virement</InputLabel>
                                        <Select value={form.type_virement} label="Type de virement"
                                            onChange={e => setForm(f => ({ ...f, type_virement: e.target.value }))}>
                                            {["Virement bancaire", "Chèque", "Espèces", "Mobile Payment"].map(t =>
                                                <MenuItem key={t} value={t}>{t}</MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel>Statut</InputLabel>
                                        <Select value={form.statut} label="Statut"
                                            onChange={e => setForm(f => ({ ...f, statut: e.target.value }))}>
                                            {["En attente", "Payée", "Rejetée"].map(s =>
                                                <MenuItem key={s} value={s}>{s}</MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Right panel – Summary */}
                <Grid item xs={12} md={4}>
                    <Card sx={{ position: "sticky", top: 80 }}>
                        <CardContent>
                            <Typography variant="h6" fontWeight={600} mb={2}>Récapitulatif</Typography>
                            {client && (
                                <Box sx={{ bgcolor: "grey.50", borderRadius: 2, p: 1.5, mb: 2 }}>
                                    <Typography variant="body2" fontWeight={600}>{client.nom}</Typography>
                                    <Typography variant="caption" color="text.secondary">{client.email}</Typography>
                                </Box>
                            )}
                            <Divider sx={{ my: 1.5 }} />
                            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                                <Typography variant="body2" color="text.secondary">Total HT</Typography>
                                <Typography fontWeight={600}>{totalHT.toFixed(2)} DH</Typography>
                            </Box>
                            {remiseGlobale > 0 && (
                                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                                    <Typography variant="body2" color="text.secondary">Remise ({form.remise_globale_pct}%)</Typography>
                                    <Typography color="error">- {remiseGlobale.toFixed(2)} DH</Typography>
                                </Box>
                            )}
                            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                                <Typography variant="body2" color="text.secondary">TVA</Typography>
                                <Typography>{tva.toFixed(2)} DH</Typography>
                            </Box>
                            <Divider sx={{ my: 1.5 }} />
                            <Box sx={{
                                display: "flex", justifyContent: "space-between",
                                bgcolor: "primary.main", color: "white",
                                borderRadius: 2, p: 1.5, mb: 3
                            }}>
                                <Typography fontWeight={700}>TOTAL TTC</Typography>
                                <Typography fontWeight={700} fontSize={18}>{totalTTC.toFixed(2)} DH</Typography>
                            </Box>

                            <Button fullWidth variant="contained" size="large" startIcon={<Save />}
                                onClick={handleSubmit} disabled={loading} sx={{ mb: 1.5 }}>
                                {loading ? "Enregistrement..." : "Enregistrer la facture"}
                            </Button>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default CreateFacturePage;
