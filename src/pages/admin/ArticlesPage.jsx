import React, { useEffect, useState } from "react";
import {
    Box, Typography, Button, Card, CardContent, TextField,
    Dialog, DialogTitle, DialogContent, DialogActions,
    IconButton, Grid, FormControl, InputLabel, Select, MenuItem,
    Alert, Table, TableHead, TableRow, TableCell, TableBody, Paper, TableContainer
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { getArticles, addArticle, updateArticle, deleteArticle, getCategories } from "../../services/jsonService";

const schema = Yup.object({
    designation: Yup.string().required("Requis"),
    prix_unitaire: Yup.number().min(0).required("Requis"),
    categorie_id: Yup.string().required("Requis"),
});

const ArticlesPage = () => {
    const [articles, setArticles] = useState([]);
    const [categories, setCategories] = useState([]);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [search, setSearch] = useState("");

    const load = async () => {
        const [arts, cats] = await Promise.all([getArticles(), getCategories()]);
        setArticles(arts); setCategories(cats);
    };

    useEffect(() => { load(); }, []);

    const getCatName = (id) => categories.find(c => c.id === id || c.id === Number(id))?.nom || "—";

    const formik = useFormik({
        initialValues: { designation: "", prix_unitaire: "", categorie_id: "" },
        validationSchema: schema,
        enableReinitialize: true,
        onSubmit: async (values, { setSubmitting, resetForm }) => {
            const payload = { ...values, prix_unitaire: Number(values.prix_unitaire), categorie_id: Number(values.categorie_id) };
            if (editing) {
                await updateArticle(editing.id, payload);
            } else {
                await addArticle(payload);
            }
            await load();
            setSubmitting(false); resetForm(); setOpen(false); setEditing(null);
        }
    });

    const openAdd = () => { setEditing(null); formik.resetForm(); setOpen(true); };
    const openEdit = (a) => {
        setEditing(a);
        formik.setValues({ designation: a.designation, prix_unitaire: a.prix_unitaire, categorie_id: String(a.categorie_id) });
        setOpen(true);
    };
    const handleDelete = async () => {
        await deleteArticle(deleting.id);
        await load();
        setDeleting(null);
    };

    const filtered = articles.filter(a =>
        a.designation?.toLowerCase().includes(search.toLowerCase()) ||
        getCatName(a.categorie_id).toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                <Box>
                    <Typography variant="h5" fontWeight={700}>Articles</Typography>
                    <Typography variant="body2" color="text.secondary">{articles.length} article(s) — JSON Server</Typography>
                </Box>
                <Button variant="contained" startIcon={<Add />} onClick={openAdd}>Nouvel article</Button>
            </Box>

            <TextField fullWidth placeholder="Rechercher..." value={search}
                onChange={e => setSearch(e.target.value)} sx={{ mb: 3, bgcolor: "white", borderRadius: 2 }} />

            <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: "grey.50" }}>
                            <TableCell fontWeight="bold">Désignation</TableCell>
                            <TableCell>Catégorie</TableCell>
                            <TableCell align="right">Prix HT (DH)</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filtered.map((a) => (
                            <TableRow key={a.id} hover>
                                <TableCell><Typography fontWeight={500}>{a.designation}</Typography></TableCell>
                                <TableCell>{getCatName(a.categorie_id)}</TableCell>
                                <TableCell align="right"><Typography fontWeight={600}>{Number(a.prix_unitaire).toLocaleString("fr-FR")}</Typography></TableCell>
                                <TableCell align="center">
                                    <IconButton size="small" onClick={() => openEdit(a)} color="primary"><Edit fontSize="small" /></IconButton>
                                    <IconButton size="small" onClick={() => setDeleting(a)} color="error"><Delete fontSize="small" /></IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
                <DialogTitle fontWeight={700}>{editing ? "Modifier l'article" : "Nouvel article"}</DialogTitle>
                <form onSubmit={formik.handleSubmit}>
                    <DialogContent sx={{ pt: 1 }}>
                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <TextField fullWidth label="Désignation" name="designation"
                                    value={formik.values.designation} onChange={formik.handleChange} onBlur={formik.handleBlur}
                                    error={formik.touched.designation && Boolean(formik.errors.designation)}
                                    helperText={formik.touched.designation && formik.errors.designation} />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField fullWidth label="Prix HT (DH)" name="prix_unitaire" type="number"
                                    value={formik.values.prix_unitaire} onChange={formik.handleChange} onBlur={formik.handleBlur}
                                    error={formik.touched.prix_unitaire && Boolean(formik.errors.prix_unitaire)}
                                    helperText={formik.touched.prix_unitaire && formik.errors.prix_unitaire} />
                            </Grid>
                            <Grid item xs={6}>
                                <FormControl fullWidth size="small" error={formik.touched.categorie_id && Boolean(formik.errors.categorie_id)}>
                                    <InputLabel>Catégorie</InputLabel>
                                    <Select name="categorie_id" value={formik.values.categorie_id} label="Catégorie"
                                        onChange={formik.handleChange}>
                                        {categories.map(c => <MenuItem key={c.id} value={String(c.id)}>{c.nom}</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={() => setOpen(false)}>Annuler</Button>
                        <Button type="submit" variant="contained" disabled={formik.isSubmitting}>Enregistrer</Button>
                    </DialogActions>
                </form>
            </Dialog>

            <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)}>
                <DialogTitle>Supprimer l'article</DialogTitle>
                <DialogContent><Alert severity="warning">Supprimer <strong>{deleting?.designation}</strong> ?</Alert></DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleting(null)}>Annuler</Button>
                    <Button onClick={handleDelete} color="error" variant="contained">Supprimer</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ArticlesPage;
