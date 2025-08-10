export interface Pokemon {
  _id: string;
  name: string;
  type: string;
  image: string;
  createdAt?: Date;
}

export interface PokemonResponse {
  data: Pokemon[];
  total: number;
  limit: number;
  offset: number;
}

export interface CreatePokemonDto {
  name: string;
  type: string;
  image: string;
}

export interface UpdatePokemonDto {
  name?: string;
  type?: string;
  image?: string;
} 