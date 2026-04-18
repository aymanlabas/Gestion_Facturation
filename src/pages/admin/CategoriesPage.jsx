import React, { useEffect, useState } from "react";
import {
    Box, Typography, Button, Card, CardContent, TextField,
    Dialog, DialogTitle, DialogContent, DialogActions,
    IconButton, Table, TableHead, TableRow, TableCell, TableBody, Paper, TableContainer, Alert
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { getCategories, addCategory, updateCategory, deleteCategory } from "../../services/jsonService";

const schema = Yup.object({
    nom: Yup.string().required("Requis"),
    tva: Yup.number().min(0).max(100).required("Requis"),
});

const TVA_LABELS = { 20: "Standard", 10: "Réduit", 0: "Exonéré" };

const CategoriesPage = () => {
    const [categories, setCategories] = useState([]);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);

    const load = async () => setCategories(await getCategories());
    useEffect(() => { load(); }, []);

    const formik = useFormik({
        initialValues: { nom: "", tva: 20 },
        validationSchema: schema,
        enableReinitialize: true,
        onSubmit: async (values, { setSubmitting, resetForm }) => {
            const payload = { ...values, tva: Number(values.tva) };
            if (editing) { await updateCategory(editing.id, payload); }
            else { await addCategory(payload); }
            await load();
            setSubmitting(false); resetForm(); setOpen(false); setEditing(null);
        }
    });

    const openEdit = (c) => {
        setEditing(c);
        formik.setValues({ nom: c.nom, tva: c.tva });
        setOpen(true);
    };
    const handleDelete = async () => {
        await deleteCategory(deleting.id);
        await load();
        setDeleting(null);
    };

    return (
        <Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                <Box>
                    <Typography variant="h5" fontWeight={700}>Catégories</Typography>
                    <Typography variant="body2" color="text.secondary">{categories.length} catégorie(s) — JSON Server</Typography>
                </Box>
                <Button variant="contained" startIcon={<Add />} onClick={() => { setEditing(null); formik.resetForm(); setOpen(true); }}>
                    Nouvelle catégorie
                </Button>
            </Box>

            <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: "grey.50" }}>
                            <TableCell>Nom</TableCell>
                            <TableCell align="center">TVA (%)</TableCell>
                            <TableCell align="center">Type TVA</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {categories.map((c) => (
                            <TableRow key={c.id} hover>
                                <TableCell><Typography fontWeight={600}>{c.nom}</Typography></TableCell>
                                <TableCell align="center">{c.tva}%</TableCell>
                                <TableCell align="center">{TVA_LABELS[c.tva] || "Personnalisé"}</TableCell>
                                <TableCell align="center">
                                    <IconButton size="small" onClick={() => openEdit(c)} color="primary"><Edit fontSize="small" /></IconButton>
                                    <IconButton size="small" onClick={() => setDeleting(c)} color="error"><Delete fontSize="small" /></IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle fontWeight={700}>{editing ? "Modifier" : "Nouvelle catégorie"}</DialogTitle>
                <form onSubmit={formik.handleSubmit}>
                    <DialogContent sx={{ pt: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                        <TextField fullWidth label="Nom de la catégorie" name="nom"
                            value={formik.values.nom} onChange={formik.handleChange}
                            error={formik.touched.nom && Boolean(formik.errors.nom)}
                            helperText={formik.touched.nom && formik.errors.nom} />
                        <TextField fullWidth label="TVA (%)" name="tva" type="number"
                            value={formik.values.tva} onChange={formik.handleChange}
                            error={formik.touched.tva && Boolean(formik.errors.tva)}
                            helperText={formik.touched.tva && formik.errors.tva} />
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={() => setOpen(false)}>Annuler</Button>
                        <Button type="submit" variant="contained" disabled={formik.isSubmitting}>Enregistrer</Button>
                    </DialogActions>
                </form>
            </Dialog>

            <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)}>
                <DialogTitle>Supprimer la catégorie</DialogTitle>
                <DialogContent><Alert severity="warning">Supprimer <strong>{deleting?.nom}</strong> ?</Alert></DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleting(null)}>Annuler</Button>
                    <Button onClick={handleDelete} color="error" variant="contained">Supprimer</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default CategoriesPage;
