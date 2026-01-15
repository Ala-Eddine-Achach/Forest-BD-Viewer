import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MapState } from './entities/map-state.entity';
import { MapStateInput } from './dto/map-state.input';

@Injectable()
export class MapStateService {
    constructor(
        @InjectRepository(MapState)
        private readonly mapStateRepository: Repository<MapState>,
    ) { }

    async getMapState(userId: number): Promise<MapState | null> {
        return this.mapStateRepository.findOne({
            where: { userId },
        });
    }

    async saveMapState(userId: number, input: MapStateInput): Promise<MapState> {
        // Check if map state already exists for user
        const existingState = await this.getMapState(userId);

        if (existingState) {
            // Update existing state
            await this.mapStateRepository.update(existingState.id, {
                longitude: input.longitude,
                latitude: input.latitude,
                zoom: input.zoom,
                filters: input.filters,
            });

            return this.getMapState(userId) as Promise<MapState>;
        }

        // Create new state
        const mapState = this.mapStateRepository.create({
            userId,
            longitude: input.longitude,
            latitude: input.latitude,
            zoom: input.zoom,
            filters: input.filters,
        });

        return this.mapStateRepository.save(mapState);
    }
}
