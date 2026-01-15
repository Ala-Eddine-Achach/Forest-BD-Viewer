import { InputType, Field, Float } from '@nestjs/graphql';
import { IsNumber, IsOptional, IsObject } from 'class-validator';
import { GraphQLJSONObject } from 'graphql-type-json';

@InputType()
export class MapStateInput {
    @Field(() => Float)
    @IsNumber()
    longitude: number;

    @Field(() => Float)
    @IsNumber()
    latitude: number;

    @Field(() => Float)
    @IsNumber()
    zoom: number;

    @Field(() => GraphQLJSONObject, { nullable: true })
    @IsOptional()
    @IsObject()
    filters?: Record<string, unknown>;
}
