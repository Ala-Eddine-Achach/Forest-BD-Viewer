'use client';

import { useState } from 'react';
import { useMapStore } from '@/stores/map-store';

export default function FilterPanel() {
    const [isExpanded, setIsExpanded] = useState(true);
    const {
        filters,
        updateSpeciesFilter,
        updateSurfaceFilter,
        resetFilters,
        availableSpecies,
        selectedGeography,
    } = useMapStore();

    const handleSpeciesChange = (species: string) => {
        const currentSpecies = filters.species;
        if (currentSpecies.includes(species)) {
            updateSpeciesFilter(currentSpecies.filter((s) => s !== species));
        } else {
            updateSpeciesFilter([...currentSpecies, species]);
        }
    };

    const handleMinSurfaceChange = (value: string) => {
        const num = value ? parseFloat(value) : undefined;
        updateSurfaceFilter(num, filters.maxSurface);
    };

    const handleMaxSurfaceChange = (value: string) => {
        const num = value ? parseFloat(value) : undefined;
        updateSurfaceFilter(filters.minSurface, num);
    };

    return (
        <div className="glass-panel overflow-hidden" style={{ width: '280px' }}>
            {/* Header with toggle */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-100/50 dark:hover:bg-gray-700/50 transition-colors"
            >
                <div className="flex items-center space-x-2">
                    <svg className="w-5 h-5 text-forest-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                    <span className="font-semibold text-gray-900 dark:text-white">Filtres</span>
                </div>
                <svg
                    className={`w-5 h-5 text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {/* Collapsible content */}
            {isExpanded && (
                <div className="px-4 pb-4 space-y-4">
                    {/* Current selection info */}
                    {(selectedGeography.regionCode || selectedGeography.departmentCode || selectedGeography.communeCode) && (
                        <div className="bg-forest-50 dark:bg-forest-900/20 rounded-lg p-3 text-sm">
                            <p className="text-forest-700 dark:text-forest-300">
                                <span className="font-medium">Sélection:</span>
                                {selectedGeography.communeCode && (
                                    <span className="block">Commune: {selectedGeography.communeCode}</span>
                                )}
                                {selectedGeography.departmentCode && !selectedGeography.communeCode && (
                                    <span className="block">Département: {selectedGeography.departmentCode}</span>
                                )}
                                {selectedGeography.regionCode && !selectedGeography.departmentCode && (
                                    <span className="block">Région: {selectedGeography.regionCode}</span>
                                )}
                            </p>
                        </div>
                    )}

                    {/* Species filter */}
                    <div>
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Espèces d&apos;arbres
                        </h4>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                            {availableSpecies.length > 0 ? (
                                availableSpecies.map((species) => (
                                    <label key={species} className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={filters.species.includes(species)}
                                            onChange={() => handleSpeciesChange(species)}
                                            className="w-4 h-4 text-forest-600 rounded border-gray-300 focus:ring-forest-500"
                                        />
                                        <span className="text-sm text-gray-700 dark:text-gray-300">{species}</span>
                                    </label>
                                ))
                            ) : (
                                <p className="text-sm text-gray-500 italic">
                                    Zoomez sur une commune pour voir les espèces
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Surface area filter */}
                    <div>
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Surface (hectares)
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="text-xs text-gray-500 dark:text-gray-400">Min</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    value={filters.minSurface ?? ''}
                                    onChange={(e) => handleMinSurfaceChange(e.target.value)}
                                    placeholder="0"
                                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-forest-500"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 dark:text-gray-400">Max</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    value={filters.maxSurface ?? ''}
                                    onChange={(e) => handleMaxSurfaceChange(e.target.value)}
                                    placeholder="∞"
                                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-forest-500"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Reset filters button */}
                    <button
                        onClick={resetFilters}
                        className="w-full flex items-center justify-center space-x-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span>Réinitialiser les filtres</span>
                    </button>
                </div>
            )}
        </div>
    );
}
