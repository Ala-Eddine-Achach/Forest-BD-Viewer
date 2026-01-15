'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function HomePage() {
    const { isAuthenticated, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && isAuthenticated) {
            router.push('/map');
        }
    }, [isAuthenticated, isLoading, router]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-forest-600"></div>
            </div>
        );
    }

    return (
        <main className="min-h-screen flex flex-col">
            {/* Hero Section */}
            <div className="flex-1 flex flex-col items-center justify-center px-4 text-center">
                {/* Logo/Icon */}
                <div className="mb-8">
                    <div className="w-24 h-24 bg-gradient-to-br from-forest-400 to-forest-700 rounded-full flex items-center justify-center shadow-2xl">
                        <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                    </div>
                </div>

                {/* Title */}
                <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
                    Forest BD
                    <span className="text-forest-600"> Viewer</span>
                </h1>

                {/* Subtitle */}
                <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mb-8">
                    Explorez les données de l&apos;inventaire forestier français (BD Forêt®)
                    à travers une interface cartographique interactive avec des capacités
                    d&apos;analyse spatiale.
                </p>

                {/* Features */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mb-12">
                    <div className="glass-panel p-6">
                        <div className="text-forest-600 mb-3">
                            <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Cartographie Interactive</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Navigation fluide à travers les régions, départements et communes</p>
                    </div>

                    <div className="glass-panel p-6">
                        <div className="text-forest-600 mb-3">
                            <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Filtres Avancés</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Filtrez par espèces d&apos;arbres et superficie</p>
                    </div>

                    <div className="glass-panel p-6">
                        <div className="text-forest-600 mb-3">
                            <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Données Cadastrales</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Visualisez les parcelles cadastrales à haute résolution</p>
                    </div>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <Link
                        href="/login"
                        className="btn-primary text-lg px-8 py-3"
                    >
                        Se connecter
                    </Link>
                    <Link
                        href="/register"
                        className="btn-secondary text-lg px-8 py-3"
                    >
                        Créer un compte
                    </Link>
                </div>
            </div>

            {/* Footer */}
            <footer className="py-6 text-center text-gray-500 dark:text-gray-400 text-sm">
                <p>
                    © 2024 Forest BD Viewer. Données:
                    <a href="https://geoservices.ign.fr/bdforet" className="text-forest-600 hover:underline ml-1" target="_blank" rel="noopener noreferrer">
                        IGN BD Forêt®
                    </a>
                </p>
            </footer>
        </main>
    );
}
