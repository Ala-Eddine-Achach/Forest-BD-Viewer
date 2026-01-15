import { Resolver, Query, Args } from '@nestjs/graphql';
import { ForestService } from './forest.service';
import { ForestData } from './entities/forest-data.entity';
import { BoundsInput, ForestFiltersInput } from './dto/forest-query.input';
import { SpatialAnalysisResult } from './dto/spatial-analysis.dto';
import { GraphQLJSONObject } from 'graphql-type-json';

@Resolver(() => ForestData)
export class ForestResolver {
    constructor(private readonly forestService: ForestService) { }

    @Query(() => [ForestData])
    async getForestData(
        @Args('bounds', { nullable: true }) bounds?: BoundsInput,
        @Args('communeCode', { nullable: true }) communeCode?: string,
        @Args('filters', { nullable: true }) filters?: ForestFiltersInput,
    ): Promise<ForestData[]> {
        if (communeCode) {
            return this.forestService.getForestDataByCommune(communeCode, filters);
        }
        return this.forestService.getForestDataInBounds(bounds!, filters);
    }

    @Query(() => [ForestData])
    async getForestDataByCommune(
        @Args('communeCode') communeCode: string,
    ): Promise<ForestData[]> {
        return this.forestService.getForestDataByCommune(communeCode);
    }

    @Query(() => [String])
    async getAvailableSpecies(): Promise<string[]> {
        return this.forestService.getAvailableSpecies();
    }

    @Query(() => SpatialAnalysisResult)
    async analyzeSpatialArea(
        @Args('polygon', { type: () => GraphQLJSONObject }) polygon: any,
    ): Promise<SpatialAnalysisResult> {
        return this.forestService.analyzeArea(polygon);
    }
}
