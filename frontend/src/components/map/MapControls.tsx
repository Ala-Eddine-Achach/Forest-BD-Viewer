'use client';

import { useMapStore } from '@/stores/map-store';
import { FRANCE_CENTER } from '@/types';

export default function MapControls() {
    const {
        showForestLayer,
        showCadastreLayer,
        toggleForestLayer,
        toggleCadastreLayer,
        setViewport,
        clearSelection,
        isLoadingForest,
        isLoadingCadastre,
    } = useMapStore();

    const handleResetView = () => {
        setViewport({
            longitude: FRANCE_CENTER.longitude,
            latitude: FRANCE_CENTER.latitude,
            zoom: 6,
        });
        clearSelection();
        // Trigger map to fly to new position
        window.dispatchEvent(new CustomEvent('resetMapView'));
    };

    return (
        <div className="glass-panel p-4 min-w-[200px]">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Couches</h3>

            <div className="space-y-3">
                {/* Forest Layer Toggle */}
                <label className="flex items-center justify-between cursor-pointer">
                    <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-forest-500 rounded"></div>
                        <span className="text-sm text-gray-700 dark:text-gray-300">Forêts</span>
                        {isLoadingForest && (
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-forest-600"></div>
                        )}
                    </div>
                    <div className="relative">
                        <input
                            type="checkbox"
                            checked={showForestLayer}
                            onChange={toggleForestLayer}
                            className="sr-only"
                        />
                        <div className={`w-10 h-6 rounded-full transition-colors ${showForestLayer ? 'bg-forest-600' : 'bg-gray-300 dark:bg-gray-600'
                            }`}>
                            <div className={`w-4 h-4 bg-white rounded-full shadow transform transition-transform mt-1 ${showForestLayer ? 'translate-x-5' : 'translate-x-1'
                                }`}></div>
                        </div>
                    </div>
                </label>

                {/* Cadastre Layer Toggle */}
                <label className="flex items-center justify-between cursor-pointer">
                    <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-orange-500 rounded border-2 border-dashed border-orange-700"></div>
                        <span className="text-sm text-gray-700 dark:text-gray-300">Cadastre</span>
                        {isLoadingCadastre && (
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-orange-600"></div>
                        )}
                    </div>
                    <div className="relative">
                        <input
                            type="checkbox"
                            checked={showCadastreLayer}
                            onChange={toggleCadastreLayer}
                            className="sr-only"
                        />
                        <div className={`w-10 h-6 rounded-full transition-colors ${showCadastreLayer ? 'bg-orange-600' : 'bg-gray-300 dark:bg-gray-600'
                            }`}>
                            <div className={`w-4 h-4 bg-white rounded-full shadow transform transition-transform mt-1 ${showCadastreLayer ? 'translate-x-5' : 'translate-x-1'
                                }`}></div>
                        </div>
                    </div>
                </label>
            </div>

            {/* Divider */}
            <hr className="my-4 border-gray-200 dark:border-gray-700" />

            {/* Reset View Button */}
            <button
                onClick={handleResetView}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span className="text-sm">Vue France</span>
            </button>
        </div>
    );
}
