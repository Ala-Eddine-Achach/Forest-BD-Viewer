import { Resolver, Query, Args } from '@nestjs/graphql';
import { GeographyService } from './geography.service';
import { Region } from './entities/region.entity';
import { Department } from './entities/department.entity';
import { Commune } from './entities/commune.entity';

@Resolver()
export class GeographyResolver {
    constructor(private readonly geographyService: GeographyService) { }

    @Query(() => [Region])
    async getRegions(): Promise<Region[]> {
        return this.geographyService.getRegions();
    }

    @Query(() => [Department])
    async getDepartments(@Args('regionCode') regionCode: string): Promise<Department[]> {
        return this.geographyService.getDepartments(regionCode);
    }

    @Query(() => [Commune])
    async getCommunes(@Args('departmentCode') departmentCode: string): Promise<Commune[]> {
        return this.geographyService.getCommunes(departmentCode);
    }

    @Query(() => Commune, { nullable: true })
    async getCommune(@Args('communeCode') communeCode: string): Promise<Commune | null> {
        return this.geographyService.getCommuneByCode(communeCode);
    }
}
