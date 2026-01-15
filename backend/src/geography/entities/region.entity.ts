import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Department } from './department.entity';

@ObjectType()
@Entity('regions')
export class Region {
    @Field(() => ID)
    @PrimaryGeneratedColumn()
    id: number;

    @Field()
    @Column({ unique: true })
    code: string;

    @Field()
    @Column()
    name: string;

    @Column({ type: 'geometry', spatialFeatureType: 'MultiPolygon', srid: 4326, nullable: true })
    geometry: string;

    @Field(() => String, { nullable: true })
    geojson?: string;

    @OneToMany(() => Department, (department) => department.region)
    departments?: Department[];
}
