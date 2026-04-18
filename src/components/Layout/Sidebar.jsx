import React, { useState } from "react";
import {
    Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
    Typography, Divider, Chip, Avatar, IconButton, useTheme
} from "@mui/material";
import {
    Dashboard, People, Receipt, Inventory2, Category,
    AdminPanelSettings, CheckCircle, ReceiptLong, ChevronLeft, Menu
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const DRAWER_WIDTH = 260;

const userNav = [
    { label: "Tableau de bord", icon: <Dashboard />, path: "/user/dashboard" },
    { label: "Clients", icon: <People />, path: "/user/clients" },
    { label: "Factures", icon: <Receipt />, path: "/user/factures" },
];

const adminNav = [
    { label: "Tableau de bord", icon: <Dashboard />, path: "/admin/dashboard" },
    { label: "Validation factures", icon: <CheckCircle />, path: "/admin/validation" },
    { label: "Articles", icon: <Inventory2 />, path: "/admin/articles" },
    { label: "Catégories", icon: <Category />, path: "/admin/categories" },
];

const Sidebar = ({ open, onToggle }) => {
    const { userRole, currentUser } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const theme = useTheme();

    const nav = userRole === "admin" ? adminNav : userNav;
    const roleColor = userRole === "admin" ? "secondary" : "primary";

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: open ? DRAWER_WIDTH : 72,
                flexShrink: 0,
                "& .MuiDrawer-paper": {
                    width: open ? DRAWER_WIDTH : 72,
                    overflowX: "hidden",
                    transition: "width 0.3s ease",
                    background: "linear-gradient(180deg, #0f172a 0%, #1e1b4b 100%)",
                    color: "white",
                    border: "none",
                    boxShadow: "4px 0 24px rgba(0,0,0,0.2)"
                }
            }}
        >
            {/* Header */}
            <Box sx={{ display: "flex", alignItems: "center", p: 2, mb: 1 }}>
                <Box sx={{
                    width: 40, height: 40, borderRadius: 2, flexShrink: 0,
                    background: "linear-gradient(135deg, #1a56db 0%, #7c3aed 100%)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: "0 4px 12px rgba(26,86,219,0.4)"
                }}>
                    <ReceiptLong sx={{ color: "white", fontSize: 22 }} />
                </Box>
                {open && (
                    <Typography variant="h6" sx={{ ml: 1.5, color: "white", fontWeight: 700, flexGrow: 1 }}>
                        FacturaPro
                    </Typography>
                )}
                <IconButton size="small" onClick={onToggle} sx={{ color: "rgba(255,255,255,0.7)" }}>
                    {open ? <ChevronLeft /> : <Menu />}
                </IconButton>
            </Box>

            <Divider sx={{ borderColor: "rgba(255,255,255,0.1)", mb: 2 }} />

            {/* User Info */}
            {open && (
                <Box sx={{ px: 2, mb: 2 }}>
                    <Box sx={{
                        display: "flex", alignItems: "center", gap: 1.5,
                        background: "rgba(255,255,255,0.06)", borderRadius: 2, p: 1.5
                    }}>
                        <Avatar sx={{ width: 36, height: 36, bgcolor: userRole === "admin" ? "#7c3aed" : "#1a56db", fontSize: 14 }}>
                            {currentUser?.email?.[0]?.toUpperCase()}
                        </Avatar>
                        <Box sx={{ overflow: "hidden" }}>
                            <Typography variant="body2" sx={{
                                color: "white", fontWeight: 600, fontSize: 12,
                                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
                            }}>
                                {currentUser?.email}
                            </Typography>
                            <Chip label={userRole?.toUpperCase()} color={roleColor} size="small"
                                sx={{ height: 18, fontSize: 10, mt: 0.5 }} />
                        </Box>
                    </Box>
                </Box>
            )}

            <List sx={{ px: 1 }}>
                {nav.map((item) => {
                    const active = location.pathname === item.path;
                    return (
                        <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                            <ListItemButton
                                onClick={() => navigate(item.path)}
                                sx={{
                                    borderRadius: 2, minHeight: 44,
                                    background: active ? "rgba(255,255,255,0.12)" : "transparent",
                                    "&:hover": { background: "rgba(255,255,255,0.08)" },
                                    justifyContent: open ? "flex-start" : "center"
                                }}
                            >
                                <ListItemIcon sx={{
                                    color: active ? "#60a5fa" : "rgba(255,255,255,0.6)",
                                    minWidth: open ? 36 : "auto"
                                }}>
                                    {item.icon}
                                </ListItemIcon>
                                {open && (
                                    <ListItemText primary={item.label}
                                        primaryTypographyProps={{
                                            fontSize: 14, fontWeight: active ? 600 : 400,
                                            color: active ? "white" : "rgba(255,255,255,0.7)"
                                        }}
                                    />
                                )}
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
        </Drawer>
    );
};

export default Sidebar;
