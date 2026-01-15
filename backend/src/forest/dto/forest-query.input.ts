import { InputType, Field, Float } from '@nestjs/graphql';
import { IsNumber, IsOptional, IsArray, IsString } from 'class-validator';

@InputType()
export class BoundsInput {
    @Field(() => Float)
    @IsNumber()
    north: number;

    @Field(() => Float)
    @IsNumber()
    south: number;

    @Field(() => Float)
    @IsNumber()
    east: number;

    @Field(() => Float)
    @IsNumber()
    west: number;
}

@InputType()
export class ForestFiltersInput {
    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    species?: string[];

    @Field(() => Float, { nullable: true })
    @IsOptional()
    @IsNumber()
    minSurface?: number;

    @Field(() => Float, { nullable: true })
    @IsOptional()
    @IsNumber()
    maxSurface?: number;
}
