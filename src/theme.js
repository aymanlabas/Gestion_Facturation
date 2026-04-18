import { createTheme } from "@mui/material/styles";

const theme = createTheme({
    palette: {
        mode: "light",
        primary: { main: "#1a56db", light: "#3b7ef4", dark: "#1040b0", contrastText: "#fff" },
        secondary: { main: "#7c3aed", light: "#9d6af5", dark: "#5b21b6", contrastText: "#fff" },
        success: { main: "#059669", light: "#34d399", dark: "#047857" },
        warning: { main: "#d97706", light: "#fbbf24", dark: "#b45309" },
        error: { main: "#dc2626", light: "#f87171", dark: "#b91c1c" },
        background: { default: "#f1f5f9", paper: "#ffffff" },
        text: { primary: "#0f172a", secondary: "#475569" },
    },
    typography: {
        fontFamily: "'Inter', 'Roboto', sans-serif",
        h4: { fontWeight: 700 },
        h5: { fontWeight: 700 },
        h6: { fontWeight: 600 },
        subtitle1: { fontWeight: 500 },
    },
    shape: { borderRadius: 12 },
    components: {
        MuiButton: {
            styleOverrides: {
                root: { borderRadius: 8, textTransform: "none", fontWeight: 600 },
                containedPrimary: {
                    background: "linear-gradient(135deg, #1a56db 0%, #7c3aed 100%)",
                    "&:hover": { background: "linear-gradient(135deg, #1040b0 0%, #5b21b6 100%)" }
                }
            }
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 16,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.06)",
                    "&:hover": { boxShadow: "0 4px 20px rgba(0,0,0,0.12)" },
                    transition: "box-shadow 0.2s ease"
                }
            }
        },
        MuiPaper: {
            styleOverrides: {
                root: { borderRadius: 12 }
            }
        },
        MuiChip: {
            styleOverrides: {
                root: { fontWeight: 600, borderRadius: 8 }
            }
        },
        MuiTextField: {
            defaultProps: { size: "small" }
        }
    }
});

export default theme;
