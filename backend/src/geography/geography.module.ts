import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Region } from './entities/region.entity';
import { Department } from './entities/department.entity';
import { Commune } from './entities/commune.entity';
import { GeographyService } from './geography.service';
import { GeographyResolver } from './geography.resolver';

@Module({
    imports: [TypeOrmModule.forFeature([Region, Department, Commune])],
    providers: [GeographyService, GeographyResolver],
    exports: [GeographyService],
})
export class GeographyModule { }
