import type { Config } from 'tailwindcss';

const config: Config = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                // Forest-themed color palette
                forest: {
                    50: '#f0fdf4',
                    100: '#dcfce7',
                    200: '#bbf7d0',
                    300: '#86efac',
                    400: '#4ade80',
                    500: '#22c55e',
                    600: '#16a34a',
                    700: '#15803d',
                    800: '#166534',
                    900: '#14532d',
                    950: '#052e16',
                },
                // Species colors for the legend
                species: {
                    chene: '#8B4513',      // Oak - Saddle Brown
                    hetre: '#228B22',       // Beech - Forest Green
                    pin: '#006400',         // Pine - Dark Green
                    sapin: '#2E8B57',       // Fir - Sea Green
                    erable: '#D2691E',      // Maple - Chocolate
                    frene: '#556B2F',       // Ash - Dark Olive Green
                    other: '#708090',       // Other - Slate Gray
                },
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            },
            backdropBlur: {
                'glass': '4px',
            },
        },
    },
    plugins: [],
};

export default config;
