import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { MapStateService } from './map-state.service';
import { MapState } from './entities/map-state.entity';
import { MapStateInput } from './dto/map-state.input';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@Resolver(() => MapState)
export class MapStateResolver {
    constructor(private readonly mapStateService: MapStateService) { }

    @Query(() => MapState, { nullable: true })
    @UseGuards(JwtAuthGuard)
    async getMapState(@CurrentUser() user: User): Promise<MapState | null> {
        return this.mapStateService.getMapState(user.id);
    }

    @Mutation(() => MapState)
    @UseGuards(JwtAuthGuard)
    async saveMapState(
        @CurrentUser() user: User,
        @Args('input') input: MapStateInput,
    ): Promise<MapState> {
        return this.mapStateService.saveMapState(user.id, input);
    }
}
