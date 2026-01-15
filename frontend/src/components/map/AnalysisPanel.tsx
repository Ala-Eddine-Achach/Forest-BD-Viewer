'use client';

import React from 'react';

interface SpeciesStat {
    species: string;
    area: number;
    percentage: number;
}

interface AnalysisResults {
    totalArea: number;
    parcels: string[];
    speciesBreakdown: SpeciesStat[];
}

interface AnalysisPanelProps {
    results: AnalysisResults | null;
    loading: boolean;
    onClose: () => void;
}

export default function AnalysisPanel({ results, loading, onClose }: AnalysisPanelProps) {
    if (!results && !loading) return null;

    return (
        <div className="glass-panel w-80 max-h-[80vh] overflow-y-auto pointer-events-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-white">Analyse de Zone</h3>
                <button
                    onClick={onClose}
                    className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <div className="p-4 space-y-6">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-8 space-y-2">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-forest-600"></div>
                        <p className="text-sm text-gray-500">Analyse en cours...</p>
                    </div>
                ) : results ? (
                    <>
                        <div className="space-y-1">
                            <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Surface Totale</p>
                            <p className="text-2xl font-bold text-forest-700">
                                {results.totalArea.toFixed(2)} <span className="text-base font-normal">ha</span>
                            </p>
                        </div>

                        <div className="space-y-3">
                            <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Composition Forestière</p>
                            <div className="space-y-3">
                                {results.speciesBreakdown.length > 0 ? (
                                    results.speciesBreakdown.map((stat) => (
                                        <div key={stat.species} className="space-y-1">
                                            <div className="flex justify-between text-sm">
                                                <span className="font-medium text-gray-700 dark:text-gray-300 truncate mr-2" title={stat.species}>
                                                    {stat.species}
                                                </span>
                                                <span className="text-gray-500 shrink-0">{stat.area.toFixed(1)} ha</span>
                                            </div>
                                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
                                                <div
                                                    className="bg-forest-500 h-1.5 rounded-full transition-all duration-500"
                                                    style={{ width: `${stat.percentage}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-500 italic">Aucune donnée forestière détectée.</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Parcelles Cadastrales</p>
                            <div className="flex flex-wrap gap-1.5">
                                {results.parcels.length > 0 ? (
                                    results.parcels.map((p) => (
                                        <span
                                            key={p}
                                            className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded text-xs border border-gray-200 dark:border-gray-700"
                                        >
                                            {p}
                                        </span>
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-500 italic">Aucune parcelle identifiée.</p>
                                )}
                            </div>
                        </div>
                    </>
                ) : null}
            </div>
        </div>
    );
}
