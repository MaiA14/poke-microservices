import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Pokemon, CreatePokemonDto, UpdatePokemonDto } from '../models/pokemon.model';
import { RuntimeEnvService } from './runtime-env.service';

@Injectable({
  providedIn: 'root'
})
export class PokemonService {
  private apiUrl: string;

  constructor(
    private http: HttpClient,
    private env: RuntimeEnvService
  ) {
    this.apiUrl = `${this.env.getPokemonApiUrl()}/pokemons`;
  }

  getAllPokemon(limit: number = 10, offset: number = 0, name?: string, type?: string): Observable<any[]> {
    let url = `${this.apiUrl}?limit=${limit}&offset=${offset}`;
    if (name) url += `&name=${encodeURIComponent(name)}`;
    if (type) url += `&type=${encodeURIComponent(type)}`;
    
    return this.http.get<any[]>(url).pipe(
      map((pokemonArray: any[]) => {
        // Transform the pokemon objects to ensure they have the correct structure
        return pokemonArray.map((pokemon: any) => ({
          _id: pokemon._id || pokemon.id || '',
          name: pokemon.name || '',
          type: pokemon.type || '',
          image: pokemon.image || ''
        }));
      })
    );
  }

  updatePokemon(id: string, updateData: UpdatePokemonDto): Observable<Pokemon> {
    return this.http.put<Pokemon>(`${this.apiUrl}/${id}`, updateData);
  }

  deletePokemon(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  createPokemon(pokemonData: CreatePokemonDto): Observable<Pokemon> {
    return this.http.post<Pokemon>(this.apiUrl, pokemonData);
  }
} 