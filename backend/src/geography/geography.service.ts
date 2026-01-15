import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Region } from './entities/region.entity';
import { Department } from './entities/department.entity';
import { Commune } from './entities/commune.entity';

@Injectable()
export class GeographyService {
    constructor(
        @InjectRepository(Region)
        private readonly regionsRepository: Repository<Region>,
        @InjectRepository(Department)
        private readonly departmentsRepository: Repository<Department>,
        @InjectRepository(Commune)
        private readonly communesRepository: Repository<Commune>,
    ) { }

    async getRegions(): Promise<Region[]> {
        const regions = await this.regionsRepository
            .createQueryBuilder('region')
            .select([
                'region.id',
                'region.code',
                'region.name',
                'ST_AsGeoJSON(region.geometry) as geojson',
            ])
            .getRawAndEntities();

        // Map GeoJSON to entities
        return regions.entities.map((entity, index) => ({
            ...entity,
            geojson: regions.raw[index].geojson,
        }));
    }

    async getDepartments(regionCode: string): Promise<Department[]> {
        const departments = await this.departmentsRepository
            .createQueryBuilder('department')
            .select([
                'department.id',
                'department.code',
                'department.name',
                'department.region_code',
                'ST_AsGeoJSON(department.geometry) as geojson',
            ])
            .where('department.region_code = :regionCode', { regionCode })
            .getRawAndEntities();

        return departments.entities.map((entity, index) => ({
            ...entity,
            geojson: departments.raw[index].geojson,
        }));
    }

    async getCommunes(departmentCode: string): Promise<Commune[]> {
        const communes = await this.communesRepository
            .createQueryBuilder('commune')
            .select([
                'commune.id',
                'commune.code',
                'commune.name',
                'commune.department_code',
                'ST_AsGeoJSON(commune.geometry) as geojson',
            ])
            .where('commune.department_code = :departmentCode', { departmentCode })
            .getRawAndEntities();

        return communes.entities.map((entity, index) => ({
            ...entity,
            geojson: communes.raw[index].geojson,
        }));
    }

    async getCommuneByCode(communeCode: string): Promise<Commune | null> {
        const result = await this.communesRepository
            .createQueryBuilder('commune')
            .select([
                'commune.id',
                'commune.code',
                'commune.name',
                'commune.department_code',
                'ST_AsGeoJSON(commune.geometry) as geojson',
            ])
            .where('commune.code = :communeCode', { communeCode })
            .getRawAndEntities();

        if (result.entities.length === 0) return null;

        return {
            ...result.entities[0],
            geojson: result.raw[0].geojson,
        };
    }
}
