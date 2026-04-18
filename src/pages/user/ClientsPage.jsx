import React, { useEffect, useState } from "react";
import {
    Box, Typography, Button, Card, CardContent, TextField,
    Dialog, DialogTitle, DialogContent, DialogActions,
    IconButton, Grid, Tooltip, Alert
} from "@mui/material";
import { Add, Edit, Delete, PersonAdd } from "@mui/icons-material";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
    subscribeClients, addClient, updateClient, deleteClient
} from "../../services/firebaseService";

const schema = Yup.object({
    nom: Yup.string().required("Nom requis"),
    email: Yup.string().email("Email invalide").required("Requis"),
    tel: Yup.string().required("Téléphone requis"),
    adresse: Yup.string().required("Adresse requise"),
});

const ClientsPage = () => {
    const [clients, setClients] = useState([]);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const unsub = subscribeClients(setClients);
        return unsub;
    }, []);

    const formik = useFormik({
        initialValues: { nom: "", email: "", tel: "", adresse: "" },
        validationSchema: schema,
        enableReinitialize: true,
        onSubmit: async (values, { setSubmitting, resetForm }) => {
            if (editing) {
                await updateClient(editing.id, values);
            } else {
                await addClient(values);
            }
            setSubmitting(false);
            resetForm();
            setOpen(false);
            setEditing(null);
        }
    });

    const openAdd = () => { setEditing(null); formik.resetForm(); setOpen(true); };
    const openEdit = (c) => {
        setEditing(c);
        formik.setValues({ nom: c.nom, email: c.email, tel: c.tel, adresse: c.adresse });
        setOpen(true);
    };
    const handleDelete = async () => {
        await deleteClient(deleting.id);
        setDeleting(null);
    };

    const filtered = clients.filter(c =>
        c.nom?.toLowerCase().includes(search.toLowerCase()) ||
        c.email?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Box>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
                <Box>
                    <Typography variant="h5" fontWeight={700}>Clients</Typography>
                    <Typography variant="body2" color="text.secondary">{clients.length} client(s) enregistré(s)</Typography>
                </Box>
                <Button variant="contained" startIcon={<PersonAdd />} onClick={openAdd}>Nouveau client</Button>
            </Box>

            <TextField
                fullWidth placeholder="Rechercher un client..." value={search}
                onChange={e => setSearch(e.target.value)}
                sx={{ mb: 3, bgcolor: "white", borderRadius: 2 }}
            />

            <Grid container spacing={2}>
                {filtered.length === 0 ? (
                    <Grid item xs={12}>
                        <Card><CardContent sx={{ textAlign: "center", py: 6 }}>
                            <Typography color="text.secondary">Aucun client trouvé</Typography>
                        </CardContent></Card>
                    </Grid>
                ) : filtered.map((c) => (
                    <Grid item xs={12} sm={6} md={4} key={c.id}>
                        <Card sx={{ height: "100%" }}>
                            <CardContent>
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                    <Box sx={{
                                        width: 44, height: 44, borderRadius: 2,
                                        background: "linear-gradient(135deg, #1a56db, #7c3aed)",
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                        color: "white", fontWeight: 700, fontSize: 18
                                    }}>
                                        {c.nom?.[0]?.toUpperCase()}
                                    </Box>
                                    <Box>
                                        <Tooltip title="Modifier"><IconButton size="small" onClick={() => openEdit(c)} color="primary"><Edit fontSize="small" /></IconButton></Tooltip>
                                        <Tooltip title="Supprimer"><IconButton size="small" onClick={() => setDeleting(c)} color="error"><Delete fontSize="small" /></IconButton></Tooltip>
                                    </Box>
                                </Box>
                                <Typography variant="h6" fontWeight={600} mt={1.5}>{c.nom}</Typography>
                                <Typography variant="body2" color="text.secondary">{c.email}</Typography>
                                <Typography variant="body2" color="text.secondary">{c.tel}</Typography>
                                <Typography variant="body2" color="text.secondary">{c.adresse}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Add/Edit Dialog */}
            <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
                <DialogTitle fontWeight={700}>{editing ? "Modifier le client" : "Nouveau client"}</DialogTitle>
                <form onSubmit={formik.handleSubmit}>
                    <DialogContent sx={{ pt: 1 }}>
                        <Grid container spacing={2}>
                            {["nom", "email", "tel", "adresse"].map((field) => (
                                <Grid item xs={12} sm={field === "adresse" ? 12 : 6} key={field}>
                                    <TextField
                                        fullWidth label={field.charAt(0).toUpperCase() + field.slice(1)}
                                        name={field} value={formik.values[field]}
                                        onChange={formik.handleChange} onBlur={formik.handleBlur}
                                        error={formik.touched[field] && Boolean(formik.errors[field])}
                                        helperText={formik.touched[field] && formik.errors[field]}
                                    />
                                </Grid>
                            ))}
                        </Grid>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={() => setOpen(false)}>Annuler</Button>
                        <Button type="submit" variant="contained" disabled={formik.isSubmitting}>
                            {formik.isSubmitting ? "Enregistrement..." : "Enregistrer"}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* Delete Confirm */}
            <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)}>
                <DialogTitle>Supprimer le client</DialogTitle>
                <DialogContent>
                    <Alert severity="warning">
                        Êtes-vous sûr de vouloir supprimer <strong>{deleting?.nom}</strong> ?
                    </Alert>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleting(null)}>Annuler</Button>
                    <Button onClick={handleDelete} color="error" variant="contained">Supprimer</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ClientsPage;
