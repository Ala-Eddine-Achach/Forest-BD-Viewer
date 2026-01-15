'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { useQuery, useLazyQuery } from '@apollo/client';
import { useMapStore } from '@/stores/map-store';
import { useAuth } from '@/contexts/auth-context';
import {
    GET_REGIONS_QUERY,
    GET_DEPARTMENTS_QUERY,
    GET_COMMUNES_QUERY,
    GET_FOREST_DATA_QUERY,
    GET_CADASTRAL_PARCELS_QUERY,
    GET_AVAILABLE_SPECIES_QUERY,
    ANALYZE_SPATIAL_AREA_QUERY,
} from '@/lib/graphql/queries';
import { getSpeciesColor, MAP_ZOOM_LEVELS } from '@/types';
// import MapboxDraw from '@mapbox/mapbox-gl-draw'; // Moved to dynamic import
import AnalysisPanel from './AnalysisPanel';
import { DRAW_STYLES } from './draw-styles';

export default function MapContainer() {
    const mapContainer = useRef<HTMLDivElement>(null);
    const map = useRef<maplibregl.Map | null>(null);
    const drawRef = useRef<any>(null);
    const drawInitializingRef = useRef<boolean>(false);
    const [mapLoaded, setMapLoaded] = useState(false);

    const { user } = useAuth();
    const {
        viewport,
        setViewport,
        showForestLayer,
        showCadastreLayer,
        filters,
        selectedGeography,
        selectRegion,
        selectDepartment,
        selectCommune,
        clearLevel,
        clearSelection,
        setAvailableSpecies,
        setLoadingForest,
        setLoadingCadastre,
    } = useMapStore();

    // Queries
    const { data: regionsData } = useQuery(GET_REGIONS_QUERY);
    const { data: speciesData } = useQuery(GET_AVAILABLE_SPECIES_QUERY);

    const [getDepartments, { data: departmentsData }] = useLazyQuery(GET_DEPARTMENTS_QUERY);
    const [getCommunes, { data: communesData }] = useLazyQuery(GET_COMMUNES_QUERY);
    const [getForestData, { data: forestData, loading: forestLoading }] = useLazyQuery(GET_FOREST_DATA_QUERY);
    const [getCadastralParcels, { data: cadastreData, loading: cadastreLoading }] = useLazyQuery(GET_CADASTRAL_PARCELS_QUERY);

    const [analyzeArea, { data: analysisData, loading: analysisLoading }] = useLazyQuery(ANALYZE_SPATIAL_AREA_QUERY);
    const [showAnalysis, setShowAnalysis] = useState(false);

    // Set available species
    useEffect(() => {
        if (speciesData?.getAvailableSpecies) {
            setAvailableSpecies(speciesData.getAvailableSpecies);
        }
    }, [speciesData, setAvailableSpecies]);

    // Update loading states
    useEffect(() => {
        setLoadingForest(forestLoading);
    }, [forestLoading, setLoadingForest]);

    useEffect(() => {
        setLoadingCadastre(cadastreLoading);
    }, [cadastreLoading, setLoadingCadastre]);

    // Initialize map
    useEffect(() => {
        if (map.current || !mapContainer.current) return;

        // Determine initial viewport (from user's saved state or default)
        const initialViewport = (user as any)?.mapState ? {
            longitude: (user as any).mapState.longitude,
            latitude: (user as any).mapState.latitude,
            zoom: (user as any).mapState.zoom,
        } : viewport;

        map.current = new maplibregl.Map({
            container: mapContainer.current,
            style: {
                version: 8,
                sources: {
                    'osm': {
                        type: 'raster',
                        tiles: [
                            'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
                            'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
                            'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png',
                        ],
                        tileSize: 256,
                        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                    },
                },
                layers: [
                    {
                        id: 'osm',
                        type: 'raster',
                        source: 'osm',
                        minzoom: 0,
                        maxzoom: 19,
                    },
                ],
            },
            center: [initialViewport.longitude, initialViewport.latitude],
            zoom: initialViewport.zoom,
            minZoom: MAP_ZOOM_LEVELS.REGION_MIN,
            maxZoom: MAP_ZOOM_LEVELS.MAX,
        });

        // Add controls
        map.current.addControl(new maplibregl.NavigationControl(), 'bottom-right');
        map.current.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-right');
        map.current.addControl(new maplibregl.FullscreenControl(), 'bottom-right');

        map.current.on('load', () => {
            setMapLoaded(true);
        });

        // Update viewport on move
        map.current.on('moveend', () => {
            if (!map.current) return;
            const center = map.current.getCenter();
            const zoom = map.current.getZoom();

            setViewport({
                longitude: center.lng,
                latitude: center.lat,
                zoom,
            });

            // Auto-clear selection logic based on zoom
            if (zoom < MAP_ZOOM_LEVELS.REGION_MIN) {
                clearSelection();
            } else if (zoom < MAP_ZOOM_LEVELS.DEPARTMENT_MIN) {
                clearLevel('department');
            } else if (zoom < MAP_ZOOM_LEVELS.COMMUNE_MIN) {
                clearLevel('commune');
            }
        });

        // Initialize Draw tool (Dynamically)
        const initDraw = async () => {
            if (drawRef.current || drawInitializingRef.current) return;
            drawInitializingRef.current = true;

            try {
                const MapboxDraw = (await import('@mapbox/mapbox-gl-draw')).default;

                // Double check after async import
                if (drawRef.current || !map.current) return;

                const drawInstance = new MapboxDraw({
                    displayControlsDefault: false,
                    controls: {
                        polygon: true,
                        trash: true,
                    },
                    defaultMode: 'simple_select',
                    styles: DRAW_STYLES
                });

                if (map.current) {
                    // Final foolproof check: see if buttons already exist in DOM
                    if (document.querySelector('.mapbox-gl-draw_polygon')) {
                        console.log('Draw control already exists in DOM, skipping.');
                        return;
                    }

                    drawRef.current = drawInstance;
                    map.current.addControl(drawInstance as any, 'top-left');

                    map.current.on('draw.create', handleDrawEvent);
                    map.current.on('draw.update', handleDrawEvent);
                    map.current.on('draw.delete', handleDrawEvent);
                }
            } catch (err) {
                console.error('Failed to initialize MapboxDraw:', err);
            } finally {
                drawInitializingRef.current = false;
            }
        };

        const handleDrawEvent = (e: any) => {
            if (!drawRef.current) return;
            const data = drawRef.current.getAll();
            if (data.features.length > 0) {
                const latestFeature = data.features[data.features.length - 1];
                analyzeArea({
                    variables: {
                        polygon: latestFeature.geometry,
                    },
                });
                setShowAnalysis(true);

                // Keep only the latest drawing for simplicity if needed
                if (data.features.length > 1) {
                    drawRef.current.delete(data.features[0].id as string);
                }
            } else {
                setShowAnalysis(false);
            }
        };

        initDraw();

        return () => {
            if (map.current) {
                if (drawRef.current) {
                    map.current.off('draw.create', handleDrawEvent);
                    map.current.off('draw.update', handleDrawEvent);
                    map.current.off('draw.delete', handleDrawEvent);
                    try {
                        map.current.removeControl(drawRef.current as any);
                    } catch (e) {
                        // Control might already be removed
                    }
                    drawRef.current = null;
                }
                map.current.remove();
                map.current = null;
            }
        };
    }, []);

    // Add regions layer
    useEffect(() => {
        if (!map.current || !mapLoaded || !regionsData?.getRegions) return;

        const geojson = {
            type: 'FeatureCollection' as const,
            features: regionsData.getRegions.map((region: { code: string; name: string; geojson: string }) => ({
                type: 'Feature' as const,
                properties: { code: region.code, name: region.name },
                geometry: JSON.parse(region.geojson),
            })),
        };

        if (map.current.getSource('regions')) {
            (map.current.getSource('regions') as maplibregl.GeoJSONSource).setData(geojson);
        } else {
            map.current.addSource('regions', { type: 'geojson', data: geojson });

            map.current.addLayer({
                id: 'regions-fill',
                type: 'fill',
                source: 'regions',
                maxzoom: MAP_ZOOM_LEVELS.REGION_MAX,
                paint: {
                    'fill-color': '#22c55e',
                    'fill-opacity': 0.1,
                },
            });

            map.current.addLayer({
                id: 'regions-line',
                type: 'line',
                source: 'regions',
                maxzoom: MAP_ZOOM_LEVELS.REGION_MAX,
                paint: {
                    'line-color': '#15803d',
                    'line-width': 2,
                },
            });

            // Click handler for regions
            map.current.on('click', 'regions-fill', (e) => {
                if (!e.features || e.features.length === 0) return;
                const feature = e.features[0];
                const code = feature.properties?.code;
                if (code) {
                    selectRegion(code);
                    getDepartments({ variables: { regionCode: code } });

                    const bounds = new maplibregl.LngLatBounds();
                    const geometry = feature.geometry as any;
                    if (geometry.type === 'Polygon') {
                        geometry.coordinates[0].forEach((coord: any) => bounds.extend(coord));
                    } else if (geometry.type === 'MultiPolygon') {
                        geometry.coordinates.forEach((poly: any) => {
                            poly[0].forEach((coord: any) => bounds.extend(coord));
                        });
                    }
                    map.current?.fitBounds(bounds, { padding: 50 });
                }
            });

            map.current.on('mouseenter', 'regions-fill', () => {
                if (map.current) map.current.getCanvas().style.cursor = 'pointer';
            });
            map.current.on('mouseleave', 'regions-fill', () => {
                if (map.current) map.current.getCanvas().style.cursor = '';
            });
        }

        // Apply highlight filter
        if (selectedGeography.regionCode) {
            map.current.setFilter('regions-fill', ['==', ['get', 'code'], selectedGeography.regionCode]);
            map.current.setPaintProperty('regions-fill', 'fill-opacity', 0.2);
        } else {
            map.current.setFilter('regions-fill', null);
            map.current.setPaintProperty('regions-fill', 'fill-opacity', 0.1);
        }
    }, [mapLoaded, regionsData, selectRegion, getDepartments, selectedGeography.regionCode]);

    // Add departments layer when region is selected
    useEffect(() => {
        if (!map.current || !mapLoaded || !departmentsData?.getDepartments) return;

        const geojson = {
            type: 'FeatureCollection' as const,
            features: departmentsData.getDepartments.map((dept: { code: string; name: string; geojson: string }) => ({
                type: 'Feature' as const,
                properties: { code: dept.code, name: dept.name },
                geometry: JSON.parse(dept.geojson),
            })),
        };

        if (map.current.getSource('departments')) {
            (map.current.getSource('departments') as maplibregl.GeoJSONSource).setData(geojson);
        } else {
            map.current.addSource('departments', { type: 'geojson', data: geojson });

            map.current.addLayer({
                id: 'departments-fill',
                type: 'fill',
                source: 'departments',
                minzoom: MAP_ZOOM_LEVELS.DEPARTMENT_MIN,
                maxzoom: MAP_ZOOM_LEVELS.DEPARTMENT_MAX,
                paint: {
                    'fill-color': '#3b82f6',
                    'fill-opacity': 0.15,
                },
            });

            map.current.addLayer({
                id: 'departments-line',
                type: 'line',
                source: 'departments',
                minzoom: MAP_ZOOM_LEVELS.DEPARTMENT_MIN,
                maxzoom: MAP_ZOOM_LEVELS.DEPARTMENT_MAX,
                paint: {
                    'line-color': '#1d4ed8',
                    'line-width': 1.5,
                },
            });

            // Click handler for departments
            map.current.on('click', 'departments-fill', (e) => {
                if (!e.features || e.features.length === 0) return;
                const feature = e.features[0];
                const code = feature.properties?.code;
                if (code) {
                    selectDepartment(code);
                    getCommunes({ variables: { departmentCode: code } });

                    const bounds = new maplibregl.LngLatBounds();
                    const geometry = feature.geometry as any;
                    if (geometry.type === 'Polygon') {
                        geometry.coordinates[0].forEach((coord: any) => bounds.extend(coord));
                    } else if (geometry.type === 'MultiPolygon') {
                        geometry.coordinates.forEach((poly: any) => {
                            poly[0].forEach((coord: any) => bounds.extend(coord));
                        });
                    }
                    map.current?.fitBounds(bounds, { padding: 50 });
                }
            });

            map.current.on('mouseenter', 'departments-fill', () => {
                if (map.current) map.current.getCanvas().style.cursor = 'pointer';
            });
            map.current.on('mouseleave', 'departments-fill', () => {
                if (map.current) map.current.getCanvas().style.cursor = '';
            });
        }

        // Apply highlight filter
        if (selectedGeography.departmentCode) {
            map.current.setFilter('departments-fill', ['==', ['get', 'code'], selectedGeography.departmentCode]);
            map.current.setPaintProperty('departments-fill', 'fill-opacity', 0.25);
        } else {
            map.current.setFilter('departments-fill', null);
            map.current.setPaintProperty('departments-fill', 'fill-opacity', 0.15);
        }
    }, [mapLoaded, departmentsData, selectDepartment, getCommunes, selectedGeography.departmentCode]);

    // Add communes layer when department is selected
    useEffect(() => {
        if (!map.current || !mapLoaded || !communesData?.getCommunes) return;

        const geojson = {
            type: 'FeatureCollection' as const,
            features: communesData.getCommunes.map((commune: { code: string; name: string; geojson: string }) => ({
                type: 'Feature' as const,
                properties: { code: commune.code, name: commune.name },
                geometry: JSON.parse(commune.geojson),
            })),
        };

        if (map.current.getSource('communes')) {
            (map.current.getSource('communes') as maplibregl.GeoJSONSource).setData(geojson);
        } else {
            map.current.addSource('communes', { type: 'geojson', data: geojson });

            map.current.addLayer({
                id: 'communes-fill',
                type: 'fill',
                source: 'communes',
                minzoom: MAP_ZOOM_LEVELS.COMMUNE_MIN,
                maxzoom: MAP_ZOOM_LEVELS.COMMUNE_MAX,
                paint: {
                    'fill-color': '#8b5cf6',
                    'fill-opacity': 0.15,
                },
            });

            map.current.addLayer({
                id: 'communes-line',
                type: 'line',
                source: 'communes',
                minzoom: MAP_ZOOM_LEVELS.COMMUNE_MIN,
                maxzoom: MAP_ZOOM_LEVELS.COMMUNE_MAX,
                paint: {
                    'line-color': '#6d28d9',
                    'line-width': 1,
                },
            });

            // Click handler for communes
            map.current.on('click', 'communes-fill', (e) => {
                if (!e.features || e.features.length === 0) return;
                const feature = e.features[0];
                const code = feature.properties?.code;
                if (code) {
                    selectCommune(code);

                    const bounds = new maplibregl.LngLatBounds();
                    const geometry = feature.geometry as any;
                    if (geometry.type === 'Polygon') {
                        geometry.coordinates[0].forEach((coord: any) => bounds.extend(coord));
                    } else if (geometry.type === 'MultiPolygon') {
                        geometry.coordinates.forEach((poly: any) => {
                            poly[0].forEach((coord: any) => bounds.extend(coord));
                        });
                    }
                    map.current?.fitBounds(bounds, { padding: 50 });
                }
            });

            map.current.on('mouseenter', 'communes-fill', () => {
                if (map.current) map.current.getCanvas().style.cursor = 'pointer';
            });
            map.current.on('mouseleave', 'communes-fill', () => {
                if (map.current) map.current.getCanvas().style.cursor = '';
            });
        }

        // Apply highlight filter
        if (selectedGeography.communeCode) {
            map.current.setFilter('communes-fill', ['==', ['get', 'code'], selectedGeography.communeCode]);
            map.current.setPaintProperty('communes-fill', 'fill-opacity', 0.25);
        } else {
            map.current.setFilter('communes-fill', null);
            map.current.setPaintProperty('communes-fill', 'fill-opacity', 0.15);
        }
    }, [mapLoaded, communesData, selectCommune, selectedGeography.communeCode]);

    // Load forest data based on viewport
    const loadForestData = useCallback(() => {
        if (!map.current || viewport.zoom < MAP_ZOOM_LEVELS.DEPARTMENT_MIN) return;

        const bounds = map.current.getBounds();
        getForestData({
            variables: {
                bounds: selectedGeography.communeCode ? undefined : {
                    north: bounds.getNorth(),
                    south: bounds.getSouth(),
                    east: bounds.getEast(),
                    west: bounds.getWest(),
                },
                communeCode: selectedGeography.communeCode,
                filters: filters.species.length > 0 ? { species: filters.species } : undefined,
            },
        });
    }, [viewport.zoom, filters.species, getForestData, selectedGeography.communeCode]);

    // Load cadastral data based on viewport
    const loadCadastreData = useCallback(() => {
        if (!map.current || viewport.zoom < MAP_ZOOM_LEVELS.CADASTRE_MIN) return;

        const bounds = map.current.getBounds();
        getCadastralParcels({
            variables: {
                bounds: {
                    north: bounds.getNorth(),
                    south: bounds.getSouth(),
                    east: bounds.getEast(),
                    west: bounds.getWest(),
                },
            },
        });
    }, [viewport.zoom, getCadastralParcels]);

    // Load data when viewport changes
    useEffect(() => {
        if (showForestLayer) {
            loadForestData();
        }
    }, [showForestLayer, loadForestData, selectedGeography.communeCode]);

    useEffect(() => {
        if (showCadastreLayer) {
            loadCadastreData();
        }
    }, [showCadastreLayer, loadCadastreData]);

    // Add forest data layer
    useEffect(() => {
        if (!map.current || !mapLoaded || !forestData?.getForestData) return;

        const geojson = {
            type: 'FeatureCollection' as const,
            features: forestData.getForestData.map((forest: {
                id: string;
                species: string;
                surfaceArea: number;
                ageClass: string;
                density: string;
                geojson: string
            }) => ({
                type: 'Feature' as const,
                properties: {
                    id: forest.id,
                    species: forest.species,
                    surfaceArea: forest.surfaceArea,
                    ageClass: forest.ageClass,
                    density: forest.density,
                    color: getSpeciesColor(forest.species),
                },
                geometry: JSON.parse(forest.geojson),
            })),
        };

        if (map.current.getSource('forest')) {
            (map.current.getSource('forest') as maplibregl.GeoJSONSource).setData(geojson);
        } else {
            map.current.addSource('forest', { type: 'geojson', data: geojson });

            map.current.addLayer({
                id: 'forest-fill',
                type: 'fill',
                source: 'forest',
                minzoom: MAP_ZOOM_LEVELS.FOREST_MIN,
                paint: {
                    'fill-color': ['get', 'color'],
                    'fill-opacity': 0.6,
                },
            });

            map.current.addLayer({
                id: 'forest-line',
                type: 'line',
                source: 'forest',
                minzoom: MAP_ZOOM_LEVELS.FOREST_MIN,
                paint: {
                    'line-color': ['get', 'color'],
                    'line-width': 1,
                },
            });

            // Popup on click
            map.current.on('click', 'forest-fill', (e) => {
                if (!e.features || e.features.length === 0 || !map.current) return;
                const feature = e.features[0];
                const props = feature.properties;

                new maplibregl.Popup()
                    .setLngLat(e.lngLat)
                    .setHTML(`
            <div class="p-2">
              <h3 class="font-bold text-lg mb-2">${props?.species || 'Unknown'}</h3>
              <div class="text-sm space-y-1">
                <p><span class="font-medium">Surface:</span> ${props?.surfaceArea?.toFixed(2) || 'N/A'} ha</p>
                <p><span class="font-medium">Classe d'âge:</span> ${props?.ageClass || 'N/A'}</p>
                <p><span class="font-medium">Densité:</span> ${props?.density || 'N/A'}</p>
              </div>
            </div>
          `)
                    .addTo(map.current);
            });

            map.current.on('mouseenter', 'forest-fill', () => {
                if (map.current) map.current.getCanvas().style.cursor = 'pointer';
            });
            map.current.on('mouseleave', 'forest-fill', () => {
                if (map.current) map.current.getCanvas().style.cursor = '';
            });
        }

        // Toggle layer visibility
        if (map.current.getLayer('forest-fill')) {
            map.current.setLayoutProperty('forest-fill', 'visibility', showForestLayer ? 'visible' : 'none');
            map.current.setLayoutProperty('forest-line', 'visibility', showForestLayer ? 'visible' : 'none');
        }
    }, [mapLoaded, forestData, showForestLayer]);

    // Add cadastral layer
    useEffect(() => {
        if (!map.current || !mapLoaded || !cadastreData?.getCadastralParcels) return;

        const geojson = {
            type: 'FeatureCollection' as const,
            features: cadastreData.getCadastralParcels.map((parcel: {
                id: string;
                parcelId: string;
                section: string;
                surfaceArea: number;
                geojson: string;
            }) => ({
                type: 'Feature' as const,
                properties: {
                    id: parcel.id,
                    parcelId: parcel.parcelId,
                    section: parcel.section,
                    surfaceArea: parcel.surfaceArea,
                },
                geometry: JSON.parse(parcel.geojson),
            })),
        };

        if (map.current.getSource('cadastre')) {
            (map.current.getSource('cadastre') as maplibregl.GeoJSONSource).setData(geojson);
        } else {
            map.current.addSource('cadastre', { type: 'geojson', data: geojson });

            map.current.addLayer({
                id: 'cadastre-fill',
                type: 'fill',
                source: 'cadastre',
                paint: {
                    'fill-color': '#f97316',
                    'fill-opacity': 0.1,
                },
            });

            map.current.addLayer({
                id: 'cadastre-line',
                type: 'line',
                source: 'cadastre',
                paint: {
                    'line-color': '#ea580c',
                    'line-width': 1,
                    'line-dasharray': [2, 2],
                },
            });

            // Popup on hover
            const popup = new maplibregl.Popup({
                closeButton: false,
                closeOnClick: false,
            });

            map.current.on('mouseenter', 'cadastre-fill', (e) => {
                if (!e.features || e.features.length === 0 || !map.current) return;
                map.current.getCanvas().style.cursor = 'pointer';

                const feature = e.features[0];
                const props = feature.properties;

                popup
                    .setLngLat(e.lngLat)
                    .setHTML(`
            <div class="p-2 text-sm">
              <p><span class="font-medium">Parcelle:</span> ${props?.parcelId || 'N/A'}</p>
              <p><span class="font-medium">Section:</span> ${props?.section || 'N/A'}</p>
              <p><span class="font-medium">Surface:</span> ${props?.surfaceArea?.toFixed(2) || 'N/A'} ha</p>
            </div>
          `)
                    .addTo(map.current);
            });

            map.current.on('mouseleave', 'cadastre-fill', () => {
                if (map.current) {
                    map.current.getCanvas().style.cursor = '';
                    popup.remove();
                }
            });
        }

        // Toggle layer visibility
        if (map.current.getLayer('cadastre-fill')) {
            map.current.setLayoutProperty('cadastre-fill', 'visibility', showCadastreLayer ? 'visible' : 'none');
            map.current.setLayoutProperty('cadastre-line', 'visibility', showCadastreLayer ? 'visible' : 'none');
        }
    }, [mapLoaded, cadastreData, showCadastreLayer]);

    return (
        <div className="relative w-full h-full">
            <div ref={mapContainer} className="w-full h-full" />

            {/* Analysis Result Panel Overlay */}
            {showAnalysis && (
                <div className="absolute top-4 left-4 z-10 pointer-events-none">
                    <AnalysisPanel
                        results={analysisData?.analyzeSpatialArea}
                        loading={analysisLoading}
                        onClose={() => setShowAnalysis(false)}
                    />
                </div>
            )}
        </div>
    );
}
