import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { ObjectType, Field, ID, Float } from '@nestjs/graphql';

@ObjectType()
@Entity('cadastral_parcels')
export class CadastralParcel {
    @Field(() => ID)
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'geometry', spatialFeatureType: 'Polygon', srid: 4326 })
    geometry: string;

    @Field(() => String)
    geojson?: string;

    @Field()
    @Column({ name: 'parcel_id', unique: true })
    parcelId: string;

    @Field({ nullable: true })
    @Column({ nullable: true })
    section?: string;

    @Field(() => Float, { nullable: true })
    @Column({ name: 'surface_area', type: 'double precision', nullable: true })
    surfaceArea?: number;

    @Field({ nullable: true })
    @Column({ name: 'commune_code', nullable: true })
    communeCode?: string;
}
