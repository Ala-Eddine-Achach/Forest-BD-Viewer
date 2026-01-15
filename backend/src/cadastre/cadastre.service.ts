import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CadastralParcel } from './entities/cadastral-parcel.entity';
import { BoundsInput } from '../forest/dto/forest-query.input';

@Injectable()
export class CadastreService {
    constructor(
        @InjectRepository(CadastralParcel)
        private readonly cadastreRepository: Repository<CadastralParcel>,
    ) { }

    async getCadastralParcelsInBounds(bounds: BoundsInput): Promise<CadastralParcel[]> {
        const rawResults = await this.cadastreRepository
            .createQueryBuilder('parcel')
            .select([
                'parcel.id as id',
                'ST_AsGeoJSON(parcel.geometry) as geojson',
                'parcel.parcel_id as "parcelId"',
                'parcel.section as section',
                'parcel.surface_area as "surfaceArea"',
                'parcel.commune_code as "communeCode"',
            ])
            .where(
                'ST_Intersects(parcel.geometry, ST_MakeEnvelope(:west, :south, :east, :north, 4326))',
                {
                    west: bounds.west,
                    south: bounds.south,
                    east: bounds.east,
                    north: bounds.north,
                },
            )
            .limit(500)
            .getRawMany();

        return rawResults.map((raw) => ({
            id: raw.id,
            geojson: raw.geojson,
            parcelId: raw.parcelId,
            section: raw.section,
            surfaceArea: raw.surfaceArea,
            communeCode: raw.communeCode,
        } as CadastralParcel));
    }

    async getCadastralParcelsByCommune(communeCode: string): Promise<CadastralParcel[]> {
        const rawResults = await this.cadastreRepository
            .createQueryBuilder('parcel')
            .select([
                'parcel.id as id',
                'ST_AsGeoJSON(parcel.geometry) as geojson',
                'parcel.parcel_id as "parcelId"',
                'parcel.section as section',
                'parcel.surface_area as "surfaceArea"',
                'parcel.commune_code as "communeCode"',
            ])
            .where('parcel.commune_code = :communeCode', { communeCode })
            .getRawMany();

        return rawResults.map((raw) => ({
            id: raw.id,
            geojson: raw.geojson,
            parcelId: raw.parcelId,
            section: raw.section,
            surfaceArea: raw.surfaceArea,
            communeCode: raw.communeCode,
        } as CadastralParcel));
    }
}
