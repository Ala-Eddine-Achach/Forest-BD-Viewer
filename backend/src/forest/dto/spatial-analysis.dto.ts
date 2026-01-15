import { ObjectType, Field, Float } from '@nestjs/graphql';

@ObjectType()
export class SpeciesStat {
    @Field()
    species: string;

    @Field(() => Float)
    area: number;

    @Field(() => Float)
    percentage: number;
}

@ObjectType()
export class SpatialAnalysisResult {
    @Field(() => Float)
    totalArea: number;

    @Field(() => [String])
    parcels: string[];

    @Field(() => [SpeciesStat])
    speciesBreakdown: SpeciesStat[];
}
