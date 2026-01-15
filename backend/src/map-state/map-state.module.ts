import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MapState } from './entities/map-state.entity';
import { MapStateService } from './map-state.service';
import { MapStateResolver } from './map-state.resolver';

@Module({
    imports: [TypeOrmModule.forFeature([MapState])],
    providers: [MapStateService, MapStateResolver],
    exports: [MapStateService],
})
export class MapStateModule { }
