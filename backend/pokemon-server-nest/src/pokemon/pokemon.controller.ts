import { Controller, Post, Body, Get, UseGuards, UseFilters, Req, Query, Param, Delete, Put } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PokemonService } from './pokemon.service';
import { AuthGuard } from '@nestjs/passport';
import { PokemonDto } from './dto/pokemon.dto';

@ApiTags('pokemon')
@Controller('api')
export class PokemonController {
  constructor(private readonly pokemonService: PokemonService) {}

  @Get('/pokemons')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all pokemons with optional filtering' })
  getPokemons(@Req() req, @Query('limit') limit: number = 20, @Query('offset') offset: number = 0, @Query('name') name?: string, @Query('type') type?: string) {
    return this.pokemonService.getPokemons(limit, offset, name, type);
  }

  @Post('/pokemons')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add a new pokemon' })
  addPokemon(@Req() req, @Body() newData: PokemonDto) {
    return this.pokemonService.addPokemon(newData);
  }

  @Put('/pokemons/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a pokemon' })
  updatePokemon(@Req() req, @Param('id') id: string, @Body() updateData: PokemonDto) {
    return this.pokemonService.updatePokemon(id, updateData);
  }

  @Delete('/pokemons/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a pokemon' })
  deletePokemon(@Req() req, @Param('id') id: string) {
    return this.pokemonService.deletePokemon(id);
  }

  @Get('/profile')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user profile' })
  getProfile(@Req() req) {
    return {
      message: 'Successfully accessed protected route!',
      user: req.user,
    };
  }
}