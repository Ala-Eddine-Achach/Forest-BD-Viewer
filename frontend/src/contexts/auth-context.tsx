"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useQuery, useMutation, useApolloClient } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { gql } from '@apollo/client';

import { ME_QUERY } from '@/lib/graphql/queries';

const LOGOUT_MUTATION = gql`
  mutation Logout {
    logout
  }
`;

interface User {
    id: string;
    email: string;
    lastLogin?: string;
    mapState?: {
        id: string;
        longitude: number;
        latitude: number;
        zoom: number;
        filters?: any;
    };
}

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    isInitialized: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

import { LOGIN_MUTATION, REGISTER_MUTATION } from '@/lib/graphql/mutations';
import { useMapStore } from '@/stores/map-store';

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isInitialized, setIsInitialized] = useState(false);
    const { data, loading, error, refetch } = useQuery(ME_QUERY, {
        errorPolicy: 'all',
        fetchPolicy: 'network-only',
    });

    useEffect(() => {
        if (data) console.log('[Auth] Me Query Data:', data);
        if (error) console.error('[Auth] Me Query Error:', error);
    }, [data, error]);

    console.log('[Auth] State:', { loading, hasData: !!data, isInitialized });

    const [loginMutation] = useMutation(LOGIN_MUTATION);
    const [registerMutation] = useMutation(REGISTER_MUTATION);
    const [logoutMutation] = useMutation(LOGOUT_MUTATION);
    const client = useApolloClient();
    const router = useRouter();

    useEffect(() => {
        if (loading) return;

        const token = localStorage.getItem('accessToken');
        console.log('[Auth] Initializing. Token found:', !!token);

        if (data?.me) {
            console.log('[Auth] User session validated:', data.me.email);
            setUser(data.me);
        } else {
            if (token) {
                console.warn('[Auth] Token found but no user session returned');
            } else {
                console.log('[Auth] No active session found');
            }
            setUser(null);
        }
        setIsInitialized(true);
    }, [data, loading]);

    const login = async (email: string, password: string) => {
        try {
            const { data } = await loginMutation({
                variables: { input: { email, password } }
            });
            if (data?.login?.accessToken) {
                localStorage.setItem('accessToken', data.login.accessToken);
                localStorage.setItem('refreshToken', data.login.refreshToken);
                setUser(data.login.user);
                router.push('/map');
            }
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
    };

    const register = async (email: string, password: string) => {
        try {
            const { data } = await registerMutation({
                variables: { input: { email, password } }
            });
            if (data?.register?.accessToken) {
                localStorage.setItem('accessToken', data.register.accessToken);
                localStorage.setItem('refreshToken', data.register.refreshToken);
                setUser(data.register.user);
                router.push('/map');
            }
        } catch (error) {
            console.error('Register failed:', error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await logoutMutation();
        } catch (error) {
            console.error('Logout mutation failed:', error);
        } finally {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            setUser(null);
            useMapStore.getState().reset();
            await client.clearStore();
            router.push('/login');
        }
    };

    const checkAuth = async () => {
        try {
            await refetch();
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            isLoading: loading || !isInitialized,
            isAuthenticated: !!user,
            isInitialized,
            login,
            register,
            logout,
            checkAuth
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
