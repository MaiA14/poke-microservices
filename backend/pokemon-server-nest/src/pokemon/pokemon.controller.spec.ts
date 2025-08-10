import { Test, TestingModule } from '@nestjs/testing';
import { PokemonController } from './pokemon.controller';
import { PokemonService } from './pokemon.service';
import { PokemonDto } from './dto/pokemon.dto';

describe('PokemonController', () => {
  let controller: PokemonController;
  let pokemonService: PokemonService;

  const mockPokemonService = {
    getPokemons: jest.fn(),
    addPokemon: jest.fn(),
    updatePokemon: jest.fn(),
    deletePokemon: jest.fn(),
  };

  const mockUser = {
    email: 'test@example.com',
    role: 'VIEW_ONLY',
  };

  const mockPokemon = {
    _id: 'pokemon123',
    name: 'Pikachu',
    type: 'Electric',
    image: 'https://example.com/pikachu.jpg',
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PokemonController],
      providers: [
        {
          provide: PokemonService,
          useValue: mockPokemonService,
        },
      ],
    }).compile();

    controller = module.get<PokemonController>(PokemonController);
    pokemonService = module.get<PokemonService>(PokemonService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getPokemons', () => {
    it('should get pokemons with default parameters', () => {
      const mockRequest = { user: mockUser };
      const mockPokemons = [mockPokemon];

      mockPokemonService.getPokemons.mockResolvedValue(mockPokemons);

      const result = controller.getPokemons(mockRequest);

      expect(pokemonService.getPokemons).toHaveBeenCalledWith(20, 0, undefined, undefined);
      expect(result).resolves.toEqual(mockPokemons);
    });

    it('should get pokemons with custom limit and offset', () => {
      const mockRequest = { user: mockUser };
      const mockPokemons = [mockPokemon];

      mockPokemonService.getPokemons.mockResolvedValue(mockPokemons);

      const result = controller.getPokemons(mockRequest, 10, 5);

      expect(pokemonService.getPokemons).toHaveBeenCalledWith(10, 5, undefined, undefined);
      expect(result).resolves.toEqual(mockPokemons);
    });

    it('should get pokemons with name filter', () => {
      const mockRequest = { user: mockUser };
      const mockPokemons = [mockPokemon];

      mockPokemonService.getPokemons.mockResolvedValue(mockPokemons);

      const result = controller.getPokemons(mockRequest, 20, 0, 'Pikachu');

      expect(pokemonService.getPokemons).toHaveBeenCalledWith(20, 0, 'Pikachu', undefined);
      expect(result).resolves.toEqual(mockPokemons);
    });

    it('should get pokemons with type filter', () => {
      const mockRequest = { user: mockUser };
      const mockPokemons = [mockPokemon];

      mockPokemonService.getPokemons.mockResolvedValue(mockPokemons);

      const result = controller.getPokemons(mockRequest, 20, 0, undefined, 'Electric');

      expect(pokemonService.getPokemons).toHaveBeenCalledWith(20, 0, undefined, 'Electric');
      expect(result).resolves.toEqual(mockPokemons);
    });

    it('should get pokemons with both name and type filters', () => {
      const mockRequest = { user: mockUser };
      const mockPokemons = [mockPokemon];

      mockPokemonService.getPokemons.mockResolvedValue(mockPokemons);

      const result = controller.getPokemons(mockRequest, 20, 0, 'Pikachu', 'Electric');

      expect(pokemonService.getPokemons).toHaveBeenCalledWith(20, 0, 'Pikachu', 'Electric');
      expect(result).resolves.toEqual(mockPokemons);
    });
  });

  describe('addPokemon', () => {
    it('should add a new pokemon successfully', () => {
      const mockRequest = { user: mockUser };
      const newPokemonData: PokemonDto = {
        name: 'Charmander',
        type: 'Fire',
        image: 'https://example.com/charmander.jpg',
      };

      const createdPokemon = { ...newPokemonData, _id: 'pokemon456', createdAt: new Date() };
      mockPokemonService.addPokemon.mockResolvedValue(createdPokemon);

      const result = controller.addPokemon(mockRequest, newPokemonData);

      expect(pokemonService.addPokemon).toHaveBeenCalledWith(newPokemonData);
      expect(result).resolves.toEqual(createdPokemon);
    });
  });

  describe('updatePokemon', () => {
    it('should update a pokemon successfully', () => {
      const mockRequest = { user: mockUser };
      const pokemonId = 'pokemon123';
      const updateData: PokemonDto = {
        name: 'Pikachu Updated',
        type: 'Electric',
        image: 'https://example.com/pikachu-updated.jpg',
      };

      const updatedPokemon = { ...updateData, _id: pokemonId, createdAt: new Date() };
      mockPokemonService.updatePokemon.mockResolvedValue(updatedPokemon);

      const result = controller.updatePokemon(mockRequest, pokemonId, updateData);

      expect(pokemonService.updatePokemon).toHaveBeenCalledWith(pokemonId, updateData);
      expect(result).resolves.toEqual(updatedPokemon);
    });
  });

  describe('deletePokemon', () => {
    it('should delete a pokemon successfully', () => {
      const mockRequest = { user: mockUser };
      const pokemonId = 'pokemon123';

      const deletedPokemon = { _id: pokemonId, name: 'Pikachu' };
      mockPokemonService.deletePokemon.mockResolvedValue(deletedPokemon);

      const result = controller.deletePokemon(mockRequest, pokemonId);

      expect(pokemonService.deletePokemon).toHaveBeenCalledWith(pokemonId);
      expect(result).resolves.toEqual(deletedPokemon);
    });
  });

  describe('getProfile', () => {
    it('should return user profile successfully', () => {
      const mockRequest = { user: mockUser };

      const result = controller.getProfile(mockRequest);

      expect(result).toEqual({
        message: 'Successfully accessed protected route!',
        user: mockUser,
      });
    });

    it('should handle request without user', () => {
      const mockRequest = {};

      const result = controller.getProfile(mockRequest);

      expect(result).toEqual({
        message: 'Successfully accessed protected route!',
        user: undefined,
      });
    });
  });
});
