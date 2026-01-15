import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { ObjectType, Field, ID, Float } from '@nestjs/graphql';

@ObjectType()
@Entity('forest_data')
export class ForestData {
    @Field(() => ID)
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'geometry', spatialFeatureType: 'MultiPolygon', srid: 4326 })
    geometry: string;

    @Field(() => String)
    geojson?: string;

    @Field()
    @Column()
    species: string;

    @Field(() => Float, { nullable: true })
    @Column({ name: 'surface_area', type: 'double precision', nullable: true })
    surfaceArea?: number;

    @Field({ nullable: true })
    @Column({ name: 'age_class', nullable: true })
    ageClass?: string;

    @Field({ nullable: true })
    @Column({ nullable: true })
    density?: string;

    @Field({ nullable: true })
    @Column({ name: 'commune_code', nullable: true })
    communeCode?: string;
}
