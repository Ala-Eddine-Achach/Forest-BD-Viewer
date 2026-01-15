import type { Metadata } from 'next';
import { ApolloWrapper } from '@/lib/apollo-provider';
import { AuthProvider } from '@/contexts/auth-context';
import './globals.css';
import './maplibre-gl.css';

export const metadata: Metadata = {
    title: 'Forest BD Viewer - French Forest Data Visualization',
    description: 'Explore French forest inventory data (BD Forêt®) through an interactive mapping interface with spatial analysis capabilities.',
    keywords: ['forest', 'France', 'BD Forêt', 'GIS', 'mapping', 'geospatial'],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                <ApolloWrapper>
                    <AuthProvider>
                        {children}
                    </AuthProvider>
                </ApolloWrapper>
            </body>
        </html>
    );
}
