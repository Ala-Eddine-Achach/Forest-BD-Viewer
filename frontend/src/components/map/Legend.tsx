'use client';

import { SPECIES_COLORS } from '@/types';

export default function Legend() {
    const speciesEntries = Object.entries(SPECIES_COLORS).filter(([key]) => key !== 'default');

    return (
        <div className="glass-panel p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">
                Légende des espèces
            </h3>

            <div className="space-y-2">
                {speciesEntries.map(([species, color]) => (
                    <div key={species} className="flex items-center space-x-2">
                        <div
                            className="w-4 h-4 rounded"
                            style={{ backgroundColor: color }}
                        ></div>
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                            {species}
                        </span>
                    </div>
                ))}

                {/* Other species */}
                <div className="flex items-center space-x-2 pt-1 border-t border-gray-200 dark:border-gray-700">
                    <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: SPECIES_COLORS.default }}
                    ></div>
                    <span className="text-sm text-gray-500 dark:text-gray-400 italic">
                        Autres
                    </span>
                </div>
            </div>

            {/* Layer indicators */}
            <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2">
                <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded border-2 border-dashed border-orange-500 bg-orange-500/20"></div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Parcelles cadastrales</span>
                </div>
                <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded border-2 border-purple-500 bg-purple-500/20"></div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Communes</span>
                </div>
                <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded border-2 border-blue-500 bg-blue-500/20"></div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Départements</span>
                </div>
                <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded border-2 border-green-600 bg-green-500/20"></div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">Régions</span>
                </div>
            </div>
        </div>
    );
}
