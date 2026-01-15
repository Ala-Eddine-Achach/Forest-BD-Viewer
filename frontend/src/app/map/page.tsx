'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import MapContainer from '@/components/map/MapContainer';
import MapControls from '@/components/map/MapControls';
import FilterPanel from '@/components/map/FilterPanel';
import Legend from '@/components/map/Legend';
import Header from '@/components/layout/Header';

export default function MapPage() {
    const { isAuthenticated, isLoading, user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, isLoading, router]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-forest-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Chargement...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="h-screen flex flex-col overflow-hidden">
            {/* Header */}
            <Header user={user} />

            {/* Main content */}
            <div className="flex-1 relative">
                {/* Map */}
                <MapContainer />

                {/* Map Controls - positioned over the map */}
                <div className="absolute top-4 right-4 z-10">
                    <MapControls />
                </div>

                {/* Filter Panel - positioned on the left */}
                <div className="absolute top-4 left-4 z-10">
                    <FilterPanel />
                </div>

                {/* Legend - positioned at the bottom left */}
                <div className="absolute bottom-8 left-4 z-10">
                    <Legend />
                </div>
            </div>
        </div>
    );
}
