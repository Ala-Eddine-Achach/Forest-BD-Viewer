import { create } from 'zustand';

export interface MapViewport {
    longitude: number;
    latitude: number;
    zoom: number;
}

export interface MapFilters {
    species: string[];
    minSurface?: number;
    maxSurface?: number;
}

interface SelectedGeography {
    regionCode?: string;
    departmentCode?: string;
    communeCode?: string;
}

interface MapStore {
    // Viewport state
    viewport: MapViewport;
    setViewport: (viewport: MapViewport) => void;

    // Layer visibility
    showForestLayer: boolean;
    showCadastreLayer: boolean;
    toggleForestLayer: () => void;
    toggleCadastreLayer: () => void;

    // Filters
    filters: MapFilters;
    setFilters: (filters: MapFilters) => void;
    updateSpeciesFilter: (species: string[]) => void;
    updateSurfaceFilter: (min?: number, max?: number) => void;
    resetFilters: () => void;

    selectedGeography: SelectedGeography;
    selectRegion: (regionCode: string) => void;
    selectDepartment: (departmentCode: string) => void;
    selectCommune: (communeCode: string) => void;
    clearSelection: () => void;
    clearLevel: (level: 'region' | 'department' | 'commune') => void;

    // Loading states
    isLoadingForest: boolean;
    isLoadingCadastre: boolean;
    setLoadingForest: (loading: boolean) => void;
    setLoadingCadastre: (loading: boolean) => void;

    // Available species for filtering
    availableSpecies: string[];
    setAvailableSpecies: (species: string[]) => void;

    // Reset store
    reset: () => void;
}

// Default viewport centered on France
const DEFAULT_VIEWPORT: MapViewport = {
    longitude: 1.888334,
    latitude: 46.603354,
    zoom: 6,
};

const DEFAULT_FILTERS: MapFilters = {
    species: [],
    minSurface: undefined,
    maxSurface: undefined,
};

export const useMapStore = create<MapStore>((set) => ({
    // Viewport
    viewport: DEFAULT_VIEWPORT,
    setViewport: (viewport) => set({ viewport }),

    // Layer visibility
    showForestLayer: true,
    showCadastreLayer: false,
    toggleForestLayer: () => set((state) => ({ showForestLayer: !state.showForestLayer })),
    toggleCadastreLayer: () => set((state) => ({ showCadastreLayer: !state.showCadastreLayer })),

    // Filters
    filters: DEFAULT_FILTERS,
    setFilters: (filters) => set({ filters }),
    updateSpeciesFilter: (species) => set((state) => ({
        filters: { ...state.filters, species },
    })),
    updateSurfaceFilter: (min, max) => set((state) => ({
        filters: { ...state.filters, minSurface: min, maxSurface: max },
    })),
    resetFilters: () => set({ filters: DEFAULT_FILTERS }),

    // Selected geography
    selectedGeography: {},
    selectRegion: (regionCode) => set({
        selectedGeography: { regionCode, departmentCode: undefined, communeCode: undefined },
    }),
    selectDepartment: (departmentCode) => set((state) => ({
        selectedGeography: { ...state.selectedGeography, departmentCode, communeCode: undefined },
    })),
    selectCommune: (communeCode) => set((state) => ({
        selectedGeography: { ...state.selectedGeography, communeCode },
    })),
    clearSelection: () => set({ selectedGeography: {} }),
    clearLevel: (level: 'region' | 'department' | 'commune') => set((state) => {
        const geo = { ...state.selectedGeography };
        if (level === 'region') {
            geo.regionCode = undefined;
            geo.departmentCode = undefined;
            geo.communeCode = undefined;
        } else if (level === 'department') {
            geo.departmentCode = undefined;
            geo.communeCode = undefined;
        } else if (level === 'commune') {
            geo.communeCode = undefined;
        }
        return { selectedGeography: geo };
    }),

    // Loading states
    isLoadingForest: false,
    isLoadingCadastre: false,
    setLoadingForest: (loading) => set({ isLoadingForest: loading }),
    setLoadingCadastre: (loading) => set({ isLoadingCadastre: loading }),

    // Available species
    availableSpecies: [],
    setAvailableSpecies: (species) => set({ availableSpecies: species }),

    // Reset store
    reset: () => set({
        viewport: DEFAULT_VIEWPORT,
        showForestLayer: true,
        showCadastreLayer: false,
        filters: DEFAULT_FILTERS,
        selectedGeography: {},
        availableSpecies: [],
    }),
}));
