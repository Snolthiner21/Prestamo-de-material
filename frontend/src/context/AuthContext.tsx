import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { Usuario, LoginCredentials, ApiResponse, AuthResponse } from '../types';

interface RegisterCredentials {
    txt_login: string;
    txt_password: string;
    txt_nombre: string;
    txt_correo?: string;
    txt_tipo_usuario?: 'admin' | 'profesor' | 'alumno';
}

interface AuthContextType {
    user: Usuario | null;
    loading: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    register: (credentials: RegisterCredentials) => Promise<void>;
    logout: () => void;
    isAuthenticated: boolean;
    isAdmin: () => boolean;
    isProfesor: () => boolean;
    isAlumno: () => boolean;
    canAccessAdminFeatures: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<Usuario | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is logged in on mount
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (token && savedUser) {
            setUser(JSON.parse(savedUser));
        }

        setLoading(false);
    }, []);

    const login = async (credentials: LoginCredentials) => {
        try {
            const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', {
                txt_login: credentials.login,
                txt_password: credentials.password,
            });

            if (response.data.success && response.data.data) {
                const { user, token } = response.data.data;
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(user));
                setUser(user);
            }
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Login failed');
        }
    };

    const register = async (credentials: RegisterCredentials) => {
        try {
            const response = await api.post<ApiResponse<AuthResponse>>('/auth/register', {
                ...credentials,
                txt_tipo_usuario: credentials.txt_tipo_usuario || 'alumno',
            });

            if (response.data.success && response.data.data) {
                const { user, token } = response.data.data;
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(user));
                setUser(user);
            }
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Registration failed');
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    // Role helper functions
    const isAdmin = () => {
        return user?.tipo_usuario === 'admin';
    };

    const isProfesor = () => {
        return user?.tipo_usuario === 'profesor';
    };

    const isAlumno = () => {
        return user?.tipo_usuario === 'alumno';
    };

    const canAccessAdminFeatures = () => {
        return user?.tipo_usuario === 'admin' || user?.tipo_usuario === 'profesor';
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isAdmin,
        isProfesor,
        isAlumno,
        canAccessAdminFeatures,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
