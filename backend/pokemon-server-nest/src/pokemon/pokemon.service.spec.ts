import { Test, TestingModule } from '@nestjs/testing';
import { PokemonService } from './pokemon.service';
import { getModelToken } from '@nestjs/mongoose';
import { HttpService } from '@nestjs/axios/dist/http.service';
import { Model } from 'mongoose';
import { Pokemon } from './schemas/pokemon.schema';
import { of, throwError } from 'rxjs';

describe('PokemonService', () => {
  let service: PokemonService;
  let pokemonModel: Model<Pokemon>;
  let httpService: HttpService;

  const mockPokemon = {
    _id: 'pokemon123',
    name: 'Pikachu',
    type: 'Electric',
    image: 'https://example.com/pikachu.jpg',
    createdAt: new Date(),
    save: jest.fn(),
    toObject: jest.fn(),
  };

  // Create a mock constructor function with proper typing
  const MockPokemonModel = jest.fn().mockImplementation((data) => {
    const mockInstance = {
      ...data,
      save: jest.fn().mockResolvedValue({ ...mockPokemon, ...data }),
      toObject: jest.fn().mockReturnValue({ ...mockPokemon, ...data }),
    };
    return mockInstance;
  }) as any;

  // Add static methods to the mock constructor
  MockPokemonModel.find = jest.fn();
  MockPokemonModel.findByIdAndDelete = jest.fn();
  MockPokemonModel.findByIdAndUpdate = jest.fn();
  MockPokemonModel.findOne = jest.fn();

  const mockHttpService = {
    get: jest.fn(),
  };

  const mockQueryBuilder = {
    sort: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    exec: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PokemonService,
        {
          provide: getModelToken(Pokemon.name),
          useValue: MockPokemonModel,
        },
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
      ],
    }).compile();

    service = module.get<PokemonService>(PokemonService);
    pokemonModel = module.get<Model<Pokemon>>(getModelToken(Pokemon.name));
    httpService = module.get<HttpService>(HttpService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getPokemons', () => {
    it('should return pokemons from database when available', async () => {
      const dbPokemons = [mockPokemon];
      MockPokemonModel.find.mockReturnValue(mockQueryBuilder);
      mockQueryBuilder.exec.mockResolvedValue(dbPokemons);

      const result = await service.getPokemons(20, 0);

      expect(MockPokemonModel.find).toHaveBeenCalledWith({});
      expect(mockQueryBuilder.sort).toHaveBeenCalledWith({ createdAt: -1 });
      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(0);
      expect(mockQueryBuilder.limit).toHaveBeenCalledWith(20);
      expect(result).toEqual(dbPokemons);
    });

    it('should fetch from API when database is empty', async () => {
      const apiPokemons = [mockPokemon];
      MockPokemonModel.find.mockReturnValue(mockQueryBuilder);
      mockQueryBuilder.exec.mockResolvedValue([]);
      mockHttpService.get.mockReturnValue(of({ data: { results: [{ url: 'https://pokeapi.co/api/v2/pokemon/25/' }] } }));

      // Mock the private methods by spying on them
      const fetchFromAPISpy = jest.spyOn(service as any, 'fetchPokemonListFromAPI').mockResolvedValue(apiPokemons);

      const result = await service.getPokemons(20, 0);

      expect(fetchFromAPISpy).toHaveBeenCalledWith(20, 0, undefined, undefined);
      expect(result).toEqual(apiPokemons);
    });

    it('should apply name filter correctly', async () => {
      const dbPokemons = [mockPokemon];
      MockPokemonModel.find.mockReturnValue(mockQueryBuilder);
      mockQueryBuilder.exec.mockResolvedValue(dbPokemons);

      await service.getPokemons(20, 0, 'Pikachu');

      expect(MockPokemonModel.find).toHaveBeenCalledWith({ name: new RegExp('^Pikachu', 'i') });
    });

    it('should apply type filter correctly', async () => {
      const dbPokemons = [mockPokemon];
      MockPokemonModel.find.mockReturnValue(mockQueryBuilder);
      mockQueryBuilder.exec.mockResolvedValue(dbPokemons);

      await service.getPokemons(20, 0, undefined, 'Electric');

      expect(MockPokemonModel.find).toHaveBeenCalledWith({ type: new RegExp('Electric', 'i') });
    });

    it('should apply both name and type filters correctly', async () => {
      const dbPokemons = [mockPokemon];
      MockPokemonModel.find.mockReturnValue(mockQueryBuilder);
      mockQueryBuilder.exec.mockResolvedValue(dbPokemons);

      await service.getPokemons(20, 0, 'Pikachu', 'Electric');

      expect(MockPokemonModel.find).toHaveBeenCalledWith({
        name: new RegExp('^Pikachu', 'i'),
        type: new RegExp('Electric', 'i'),
      });
    });
  });

  describe('deletePokemon', () => {
    it('should delete pokemon successfully', async () => {
      const pokemonId = 'pokemon123';
      const deletedPokemon = { ...mockPokemon, _id: pokemonId };
      MockPokemonModel.findByIdAndDelete.mockResolvedValue(deletedPokemon);

      const result = await service.deletePokemon(pokemonId);

      expect(MockPokemonModel.findByIdAndDelete).toHaveBeenCalledWith(pokemonId);
      expect(result).toEqual(deletedPokemon);
    });

    it('should return null when pokemon not found', async () => {
      const pokemonId = 'nonexistent';
      MockPokemonModel.findByIdAndDelete.mockResolvedValue(null);

      const result = await service.deletePokemon(pokemonId);

      expect(MockPokemonModel.findByIdAndDelete).toHaveBeenCalledWith(pokemonId);
      expect(result).toBeNull();
    });
  });

  describe('updatePokemon', () => {
    it('should update pokemon successfully', async () => {
      const pokemonId = 'pokemon123';
      const updateData = { name: 'Pikachu Updated', type: 'Electric' };
      const updatedPokemon = { ...mockPokemon, ...updateData };
      MockPokemonModel.findByIdAndUpdate.mockResolvedValue(updatedPokemon);

      const result = await service.updatePokemon(pokemonId, updateData);

      expect(MockPokemonModel.findByIdAndUpdate).toHaveBeenCalledWith(pokemonId, updateData, { new: true });
      expect(result).toEqual(updatedPokemon);
    });

    it('should return null when pokemon not found', async () => {
      const pokemonId = 'nonexistent';
      const updateData = { name: 'Pikachu Updated' };
      MockPokemonModel.findByIdAndUpdate.mockResolvedValue(null);

      const result = await service.updatePokemon(pokemonId, updateData);

      expect(MockPokemonModel.findByIdAndUpdate).toHaveBeenCalledWith(pokemonId, updateData, { new: true });
      expect(result).toBeNull();
    });
  });

  describe('addPokemon', () => {
    it('should add new pokemon successfully', async () => {
      const newData = {
        name: 'Charmander',
        type: 'Fire',
        image: 'https://example.com/charmander.jpg',
      };

      const result = await service.addPokemon(newData);

      expect(MockPokemonModel).toHaveBeenCalledWith({
        ...newData,
        createdAt: expect.any(Date),
      });
      
      // Get the last created instance and check its save method was called
      const lastInstance = MockPokemonModel.mock.results[MockPokemonModel.mock.results.length - 1].value;
      expect(lastInstance.save).toHaveBeenCalled();
      
      // Check result without comparing dates exactly
      expect(result).toMatchObject({
        _id: mockPokemon._id,
        name: newData.name,
        type: newData.type,
        image: newData.image,
      });
      expect(result.createdAt).toBeInstanceOf(Date);
    });
  });

  describe('fetchPokemonListFromAPI', () => {
    it('should fetch pokemon list from API successfully', async () => {
      const apiResponse = {
        data: {
          results: [
            { url: 'https://pokeapi.co/api/v2/pokemon/25/' },
            { url: 'https://pokeapi.co/api/v2/pokemon/1/' },
          ],
        },
      };

      mockHttpService.get.mockReturnValue(of(apiResponse));

      // Mock the private method
      const processPokemonDetailsSpy = jest.spyOn(service as any, 'processPokemonDetails').mockResolvedValue([mockPokemon]);

      const result = await service['fetchPokemonListFromAPI'](20, 0);

      expect(mockHttpService.get).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon?limit=20&offset=0');
      expect(processPokemonDetailsSpy).toHaveBeenCalledWith(apiResponse.data.results, undefined, undefined);
      expect(result).toEqual([mockPokemon]);
    });

    it('should handle API errors', async () => {
      const apiError = new Error('API request failed');
      mockHttpService.get.mockReturnValue(throwError(() => apiError));

      await expect(service['fetchPokemonListFromAPI'](20, 0)).rejects.toThrow('API request failed');
    });
  });

  describe('processPokemonDetails', () => {
    it('should process pokemon details and save to database', async () => {
      const pokemonData = [
        { url: 'https://pokeapi.co/api/v2/pokemon/25/' },
      ];

      const pokemonDetails = {
        data: {
          id: 25,
          name: 'Pikachu',
          types: [{ type: { name: 'Electric' } }],
          sprites: { front_default: 'https://example.com/pikachu.jpg' },
        },
      };

      mockHttpService.get.mockReturnValue(of(pokemonDetails));
      MockPokemonModel.findOne.mockResolvedValue(null);

      const result = await service['processPokemonDetails'](pokemonData);

      expect(mockHttpService.get).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon/25/');
      expect(MockPokemonModel.findOne).toHaveBeenCalledWith({ id: 25 });
      expect(MockPokemonModel).toHaveBeenCalledWith({
        id: 25,
        name: 'Pikachu',
        type: 'Electric',
        image: 'https://example.com/pikachu.jpg',
        createdAt: expect.any(Date),
      });
      
      // Get the last created instance and check its save method was called
      const lastInstance = MockPokemonModel.mock.results[MockPokemonModel.mock.results.length - 1].value;
      expect(lastInstance.save).toHaveBeenCalled();
      
      // Check result without comparing dates exactly
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        _id: mockPokemon._id,
        id: 25,
        name: 'Pikachu',
        type: 'Electric',
        image: 'https://example.com/pikachu.jpg',
      });
      expect(result[0].createdAt).toBeInstanceOf(Date);
    });

    it('should skip existing pokemon', async () => {
      const pokemonData = [
        { url: 'https://pokeapi.co/api/v2/pokemon/25/' },
      ];

      const pokemonDetails = {
        data: {
          id: 25,
          name: 'Pikachu',
          types: [{ type: { name: 'Electric' } }],
          sprites: { front_default: 'https://example.com/pikachu.jpg' },
        },
      };

      mockHttpService.get.mockReturnValue(of(pokemonDetails));
      MockPokemonModel.findOne.mockResolvedValue(mockPokemon); // Pokemon already exists

      const result = await service['processPokemonDetails'](pokemonData);

      expect(MockPokemonModel.findOne).toHaveBeenCalledWith({ id: 25 });
      expect(MockPokemonModel).not.toHaveBeenCalled();
      expect(result).toEqual([]);
    });

    it('should filter by name when provided', async () => {
      const pokemonData = [
        { url: 'https://pokeapi.co/api/v2/pokemon/25/' },
      ];

      const pokemonDetails = {
        data: {
          id: 25,
          name: 'Pikachu',
          types: [{ type: { name: 'Electric' } }],
          sprites: { front_default: 'https://example.com/pikachu.jpg' },
        },
      };

      mockHttpService.get.mockReturnValue(of(pokemonDetails));
      MockPokemonModel.findOne.mockResolvedValue(null);

      // Test with name filter that doesn't match
      const result = await service['processPokemonDetails'](pokemonData, 'Charizard');

      expect(result).toEqual([]);
      expect(MockPokemonModel).not.toHaveBeenCalled();
    });

    it('should filter by type when provided', async () => {
      const pokemonData = [
        { url: 'https://pokeapi.co/api/v2/pokemon/25/' },
      ];

      const pokemonDetails = {
        data: {
          id: 25,
          name: 'Pikachu',
          types: [{ type: { name: 'Electric' } }],
          sprites: { front_default: 'https://example.com/pikachu.jpg' },
        },
      };

      mockHttpService.get.mockReturnValue(of(pokemonDetails));
      MockPokemonModel.findOne.mockResolvedValue(null);

      // Test with type filter that doesn't match
      const result = await service['processPokemonDetails'](pokemonData, undefined, 'Fire');

      expect(result).toEqual([]);
      expect(MockPokemonModel).not.toHaveBeenCalled();
    });
  });
});
