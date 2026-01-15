// User types
export interface User {
    id: string;
    email: string;
    createdAt: string;
    lastLogin?: string;
    mapState?: MapState;
}

export interface MapState {
    longitude: number;
    latitude: number;
    zoom: number;
    filters?: Record<string, unknown>;
    updatedAt: string;
}

export interface AuthPayload {
    accessToken: string;
    refreshToken: string;
    user: User;
}

// Geography types
export interface Region {
    id: string;
    code: string;
    name: string;
    geojson?: string;
}

export interface Department {
    id: string;
    code: string;
    name: string;
    regionCode: string;
    geojson?: string;
}

export interface Commune {
    id: string;
    code: string;
    name: string;
    departmentCode: string;
    geojson?: string;
}

// Forest data types
export interface ForestData {
    id: string;
    geojson: string;
    species: string;
    surfaceArea?: number;
    ageClass?: string;
    density?: string;
    communeCode?: string;
}

// Cadastral types
export interface CadastralParcel {
    id: string;
    geojson: string;
    parcelId: string;
    section?: string;
    surfaceArea?: number;
    communeCode?: string;
}

// Query input types
export interface BoundsInput {
    north: number;
    south: number;
    east: number;
    west: number;
}

export interface ForestFiltersInput {
    species?: string[];
    minSurface?: number;
    maxSurface?: number;
}

// Species color mapping
export const SPECIES_COLORS: Record<string, string> = {
    'Chêne': '#8B4513',
    'Hêtre': '#228B22',
    'Pin': '#006400',
    'Sapin': '#2E8B57',
    'Érable': '#D2691E',
    'Frêne': '#556B2F',
    'Forêt': '#22C55E', // Vibrant green for the imported data
    'default': '#708090',
};

export function getSpeciesColor(species: string): string {
    return SPECIES_COLORS[species] || SPECIES_COLORS.default;
}

// Map constants
export const FRANCE_CENTER = {
    longitude: 2.22, // Centered on Hauts-de-Seine (Dept 92) where we have data
    latitude: 48.83,
};

export const MAP_ZOOM_LEVELS = {
    COUNTRY: 7,
    REGION_MIN: 5,
    REGION_MAX: 7,
    DEPARTMENT_MIN: 8,
    DEPARTMENT_MAX: 10,
    COMMUNE_MIN: 11,
    COMMUNE_MAX: 13,
    FOREST_MIN: 14,
    CADASTRE_MIN: 16,
    MAX: 18,
};
