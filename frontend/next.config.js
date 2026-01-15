/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    transpilePackages: ['maplibre-gl'],
    webpack: (config) => {
        // Fix for maplibre-gl
        config.resolve.alias = {
            ...config.resolve.alias,
            'maplibre-gl': 'maplibre-gl/dist/maplibre-gl.js',
        };
        return config;
    },
};

module.exports = nextConfig;
