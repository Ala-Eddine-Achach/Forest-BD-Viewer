import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Region } from './region.entity';
import { Commune } from './commune.entity';

@ObjectType()
@Entity('departments')
export class Department {
    @Field(() => ID)
    @PrimaryGeneratedColumn()
    id: number;

    @Field()
    @Column({ unique: true })
    code: string;

    @Field()
    @Column()
    name: string;

    @Field()
    @Column({ name: 'region_code' })
    regionCode: string;

    @Column({ type: 'geometry', spatialFeatureType: 'MultiPolygon', srid: 4326, nullable: true })
    geometry: string;

    @Field(() => String, { nullable: true })
    geojson?: string;

    @ManyToOne(() => Region, (region) => region.departments)
    @JoinColumn({ name: 'region_code', referencedColumnName: 'code' })
    region?: Region;

    @OneToMany(() => Commune, (commune) => commune.department)
    communes?: Commune[];
}
