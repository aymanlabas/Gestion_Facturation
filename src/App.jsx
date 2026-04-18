import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { Box, Toolbar } from "@mui/material";
import theme from "./theme";
import { AuthProvider } from "./contexts/AuthContext";
import PrivateRoute from "./routes/PrivateRoute";
import LoginPage from "./pages/LoginPage";
import SetupPage from "./pages/SetupPage";
import Sidebar from "./components/Layout/Sidebar";
import Navbar from "./components/Layout/Navbar";

// USER pages
import DashboardUser from "./pages/user/DashboardUser";
import ClientsPage from "./pages/user/ClientsPage";
import FacturesPage from "./pages/user/FacturesPage";
import CreateFacturePage from "./pages/user/CreateFacturePage";

// ADMIN pages
import DashboardAdmin from "./pages/admin/DashboardAdmin";
import ArticlesPage from "./pages/admin/ArticlesPage";
import CategoriesPage from "./pages/admin/CategoriesPage";
import ValidationPage from "./pages/admin/ValidationPage";

const AppLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <Box component="main" sx={{
        flexGrow: 1,
        bgcolor: "background.default",
        minHeight: "100vh",
        transition: "margin-left 0.3s ease"
      }}>
        <Navbar sidebarOpen={sidebarOpen} />
        <Toolbar />
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/setup" element={<SetupPage />} />
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* USER routes */}
            <Route path="/user/dashboard" element={
              <PrivateRoute role="user"><AppLayout><DashboardUser /></AppLayout></PrivateRoute>
            } />
            <Route path="/user/clients" element={
              <PrivateRoute role="user"><AppLayout><ClientsPage /></AppLayout></PrivateRoute>
            } />
            <Route path="/user/factures" element={
              <PrivateRoute role="user"><AppLayout><FacturesPage /></AppLayout></PrivateRoute>
            } />
            <Route path="/user/factures/create" element={
              <PrivateRoute role="user"><AppLayout><CreateFacturePage /></AppLayout></PrivateRoute>
            } />

            {/* ADMIN routes */}
            <Route path="/admin/dashboard" element={
              <PrivateRoute role="admin"><AppLayout><DashboardAdmin /></AppLayout></PrivateRoute>
            } />
            <Route path="/admin/validation" element={
              <PrivateRoute role="admin"><AppLayout><ValidationPage /></AppLayout></PrivateRoute>
            } />
            <Route path="/admin/articles" element={
              <PrivateRoute role="admin"><AppLayout><ArticlesPage /></AppLayout></PrivateRoute>
            } />
            <Route path="/admin/categories" element={
              <PrivateRoute role="admin"><AppLayout><CategoriesPage /></AppLayout></PrivateRoute>
            } />

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
