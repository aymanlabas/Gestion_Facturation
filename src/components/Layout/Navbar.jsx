import React from "react";
import {
    AppBar, Toolbar, Typography, IconButton, Box, Chip, Tooltip
} from "@mui/material";
import { Logout, NotificationsOutlined, AdminPanelSettings, AccountCircle } from "@mui/icons-material";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const Navbar = ({ sidebarOpen }) => {
    const { currentUser, userRole, logout } = useAuth();
    const navigate = useNavigate();
    const drawerWidth = sidebarOpen ? 260 : 72;

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <AppBar
            position="fixed"
            elevation={0}
            sx={{
                left: drawerWidth,
                width: `calc(100% - ${drawerWidth}px)`,
                transition: "width 0.3s ease, left 0.3s ease",
                background: "rgba(255,255,255,0.9)",
                backdropFilter: "blur(12px)",
                borderBottom: "1px solid rgba(0,0,0,0.06)",
                color: "text.primary"
            }}
        >
            <Toolbar sx={{ justifyContent: "space-between" }}>
                <Typography variant="h6" fontWeight={600} color="text.primary">
                    {userRole === "admin" ? "Administration" : "Espace Comptable"}
                </Typography>

                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Chip
                        icon={userRole === "admin" ? <AdminPanelSettings sx={{ fontSize: 16 }} /> : <AccountCircle sx={{ fontSize: 16 }} />}
                        label={currentUser?.email}
                        variant="outlined"
                        size="small"
                        color={userRole === "admin" ? "secondary" : "primary"}
                        sx={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis" }}
                    />
                    <Tooltip title="Déconnexion">
                        <IconButton onClick={handleLogout} size="small" color="error"
                            sx={{ border: "1px solid", borderColor: "error.light", borderRadius: 2 }}>
                            <Logout fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;
