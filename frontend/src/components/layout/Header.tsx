'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { useMutation } from '@apollo/client';
import { SAVE_MAP_STATE_MUTATION } from '@/lib/graphql/mutations';
import { useMapStore } from '@/stores/map-store';
import { useState } from 'react';

interface HeaderProps {
    user: {
        email: string;
        mapState?: any;
    } | null;
}

export default function Header({ user }: HeaderProps) {
    const { logout } = useAuth();
    const { viewport, filters } = useMapStore();
    const [saveMapState] = useMutation(SAVE_MAP_STATE_MUTATION);
    const [isSaving, setIsSaving] = useState(false);

    // Map state is saved automatically on logout now


    const handleLogout = async () => {
        // Save current view before logout
        try {
            await saveMapState({
                variables: {
                    input: {
                        longitude: viewport.longitude,
                        latitude: viewport.latitude,
                        zoom: viewport.zoom,
                        filters: {
                            species: filters.species,
                            minSurface: filters.minSurface,
                            maxSurface: filters.maxSurface,
                        },
                    },
                },
            });
        } catch (error) {
            console.error('Failed to save map state:', error);
        }
        await logout();
    };

    return (
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 z-50">
            <div className="px-4 py-3 flex items-center justify-between">
                {/* Logo */}
                <Link href="/map" className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-forest-400 to-forest-700 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                    </div>
                    <span className="text-xl font-bold text-gray-900 dark:text-white">
                        Forest BD <span className="text-forest-600">Viewer</span>
                    </span>
                </Link>

                {/* Actions */}
                <div className="flex items-center space-x-4">
                    {/* User Menu */}
                    <div className="flex items-center space-x-3">
                        <span className="text-sm text-gray-600 dark:text-gray-400 hidden sm:inline">
                            {user?.email}
                        </span>
                        <button
                            onClick={handleLogout}
                            className="flex items-center space-x-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            <span className="hidden sm:inline">Déconnexion</span>
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}
