import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ForestData } from './entities/forest-data.entity';
import { BoundsInput, ForestFiltersInput } from './dto/forest-query.input';

@Injectable()
export class ForestService {
    constructor(
        @InjectRepository(ForestData)
        private readonly forestRepository: Repository<ForestData>,
    ) { }

    async getForestDataInBounds(
        bounds: BoundsInput,
        filters?: ForestFiltersInput,
    ): Promise<ForestData[]> {
        let query = this.forestRepository
            .createQueryBuilder('forest')
            .select([
                'forest.id as id',
                'ST_AsGeoJSON(forest.geometry) as geojson',
                'forest.species as species',
                'forest.surface_area as "surfaceArea"',
                'forest.age_class as "ageClass"',
                'forest.density as density',
                'forest.commune_code as "communeCode"',
            ])
            .where(
                `ST_Intersects(
          forest.geometry,
          ST_MakeEnvelope(:west, :south, :east, :north, 4326)
        )`,
                {
                    west: bounds.west,
                    south: bounds.south,
                    east: bounds.east,
                    north: bounds.north,
                },
            );

        // Apply species filter
        if (filters?.species && filters.species.length > 0) {
            query = query.andWhere('forest.species IN (:...species)', {
                species: filters.species,
            });
        }

        // Apply surface area filters
        if (filters?.minSurface !== undefined) {
            query = query.andWhere('forest.surface_area >= :minSurface', {
                minSurface: filters.minSurface,
            });
        }

        if (filters?.maxSurface !== undefined) {
            query = query.andWhere('forest.surface_area <= :maxSurface', {
                maxSurface: filters.maxSurface,
            });
        }

        // Limit results for performance
        query = query.limit(1000);

        const rawResults = await query.getRawMany();

        // Map raw results to entities
        return rawResults.map((raw) => ({
            id: raw.id,
            geojson: raw.geojson,
            species: raw.species,
            surfaceArea: raw.surfaceArea,
            ageClass: raw.ageClass,
            density: raw.density,
            communeCode: raw.communeCode,
        } as ForestData));
    }

    async getForestDataByCommune(communeCode: string, filters?: ForestFiltersInput): Promise<ForestData[]> {
        let query = this.forestRepository
            .createQueryBuilder('forest')
            .select([
                'forest.id as id',
                'ST_AsGeoJSON(forest.geometry) as geojson',
                'forest.species as species',
                'forest.surface_area as "surfaceArea"',
                'forest.age_class as "ageClass"',
                'forest.density as density',
                'forest.commune_code as "communeCode"',
            ])
            .where('forest.commune_code = :communeCode', { communeCode });

        // Apply species filter
        if (filters?.species && filters.species.length > 0) {
            query = query.andWhere('forest.species IN (:...species)', {
                species: filters.species,
            });
        }

        // Apply surface area filters
        if (filters?.minSurface !== undefined) {
            query = query.andWhere('forest.surface_area >= :minSurface', {
                minSurface: filters.minSurface,
            });
        }

        if (filters?.maxSurface !== undefined) {
            query = query.andWhere('forest.surface_area <= :maxSurface', {
                maxSurface: filters.maxSurface,
            });
        }

        const rawResults = await query.limit(500).getRawMany();

        return rawResults.map((raw) => ({
            id: raw.id,
            geojson: raw.geojson,
            species: raw.species,
            surfaceArea: raw.surfaceArea,
            ageClass: raw.ageClass,
            density: raw.density,
            communeCode: raw.communeCode,
        } as ForestData));
    }

    async getAvailableSpecies(): Promise<string[]> {
        const results = await this.forestRepository
            .createQueryBuilder('forest')
            .select('DISTINCT forest.species', 'species')
            .orderBy('forest.species', 'ASC')
            .getRawMany();

        return results.map((r) => r.species);
    }

    async analyzeArea(polygonGeoJson: any): Promise<any> {
        const geom = JSON.stringify(polygonGeoJson);

        // 1. Calculate Total Area of the drawn polygon
        const areaResult = await this.forestRepository.query(
            'SELECT ST_Area(ST_SetSRID(ST_GeomFromGeoJSON($1), 4326)::geography) / 10000 as area',
            [geom]
        );
        const totalArea = parseFloat(areaResult[0].area);

        // 2. Intersect with forest_data for Species Breakdown
        // We use ST_Intersection to get the portion of forest inside our polygon
        const speciesResult = await this.forestRepository.query(
            `SELECT 
        species, 
        SUM(ST_Area(ST_Intersection(geometry, ST_SetSRID(ST_GeomFromGeoJSON($1), 4326))::geography) / 10000) as area
       FROM forest_data 
       WHERE ST_Intersects(geometry, ST_SetSRID(ST_GeomFromGeoJSON($1), 4326))
       GROUP BY species`,
            [geom]
        );

        const speciesBreakdown = speciesResult.map((res: any) => ({
            species: res.species,
            area: parseFloat(res.area),
            percentage: (parseFloat(res.area) / totalArea) * 100,
        }));

        // 3. Intersect with cadastral_parcels for Parcel Names
        const parcelsResult = await this.forestRepository.query(
            `SELECT DISTINCT parcel_id as "parcelId" 
       FROM cadastral_parcels 
       WHERE ST_Intersects(geometry, ST_SetSRID(ST_GeomFromGeoJSON($1), 4326))`,
            [geom]
        );

        const parcels = parcelsResult.map((p: any) => p.parcelId);

        return {
            totalArea,
            speciesBreakdown,
            parcels,
        };
    }
}
