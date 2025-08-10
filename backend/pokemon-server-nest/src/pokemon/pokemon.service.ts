import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Pokemon } from './schemas/pokemon.schema';
import { HttpService } from '@nestjs/axios/dist/http.service';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class PokemonService {
  private apiUrl = 'https://pokeapi.co/api/v2/';

  constructor(
    @InjectModel(Pokemon.name) private pokemonModel: Model<Pokemon>,
    private httpService: HttpService
  ) {}

  async getPokemons(limit: number, offset: number, name?: string, type?: string) {
    const pokemons = await this.fetchPokemonListFromDB(limit, offset, name, type);
    if (pokemons.length == 0) {
      const newPokemons = await this.fetchPokemonListFromAPI(limit, offset, name, type);
      pokemons.push(...newPokemons);
    }
    return pokemons
  }

  async deletePokemon(id: string) {
    return this.pokemonModel.findByIdAndDelete(id);
  }

  async updatePokemon(id: string, updateData: any) {
    return this.pokemonModel.findByIdAndUpdate(id , updateData, { new: true });
  }

  async addPokemon(newData: any) {
    const pokemon = new this.pokemonModel({
      ...newData,
      createdAt: new Date()
    });
    return await pokemon.save();
  }

  private async fetchPokemonListFromDB(limit: number, offset: number, name?: string, type?: string) {
    const query: Record<string, any> = {};

    if (name) {
      // Match Pokémon names starting with `name` (case-insensitive)
      query.name = new RegExp(`^${name}`, 'i');
    }

    if (type) {
      // Match Pokémon type containing `type` (case-insensitive)
      query.type = new RegExp(type, 'i');
    }
    
    return this.pokemonModel
      .find(query)
      .sort({ createdAt: -1 }) // Sort by creation date, newest first
      .skip(offset)
      .limit(limit)
      .exec();
  }

  private async fetchPokemonListFromAPI(limit: number, offset: number, name?: string, type?: string) {
    try {
      const response = await firstValueFrom(this.httpService.get(`${this.apiUrl}pokemon?limit=${limit}&offset=${offset}`));
      return await this.processPokemonDetails(response.data.results, name, type);
    } catch (error) {
      console.error('Error fetching Pokémon list from API:', error);
      throw error;
    }
  }

  private async processPokemonDetails(pokemonData: any[], pokemonName?: string, pokemonType?: string) {
    const savedPokemons: any[] = [];
    for (const poke of pokemonData) {
      try {
        const pokeDetails = await firstValueFrom(this.httpService.get(poke.url));
        const { id, name, types, sprites } = pokeDetails.data;
        const image = sprites?.front_default || 'default-image-url';
        const type = types.map(t => t.type.name).join(', ');

        if (pokemonName && !name.startsWith(pokemonName)) {
          continue;
        }

        if (pokemonType && !type.includes(pokemonType)) {
          continue;
        }

        const existingPokemon = await this.pokemonModel.findOne({ id });
        if (!existingPokemon) {
          const pokemon = new this.pokemonModel({
            id,
            name,
            type,
            image,
            createdAt: new Date()
          });
          await pokemon.save();
          savedPokemons.push(pokemon.toObject());
        }
      } catch (error) {
        console.error('Error fetching Pokémon details from API:', error);
        throw error;
      }
    }
    return savedPokemons;
  }

}