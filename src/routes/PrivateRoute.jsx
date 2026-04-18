import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const PrivateRoute = ({ children, role }) => {
    const { currentUser, userRole } = useAuth();
    if (!currentUser) return <Navigate to="/login" replace />;
    if (role && userRole !== role) {
        return <Navigate to={userRole === "admin" ? "/admin/dashboard" : "/user/dashboard"} replace />;
    }
    return children;
};

export default PrivateRoute;
