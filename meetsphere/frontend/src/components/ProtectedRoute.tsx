import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="text-white text-center mt-10">Loading...</div>;
    }

    if (!user) {
        return <Navigate to="/login" />;
    }

    return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
