import { PokemonService } from '../../src/services/pokemon/PokemonService';
import { CacheService } from '../../src/services/cache/CacheService';
import { IPokemon, IPokemonProvider, ITranslator } from '../../src/shared/types';
import { NotFoundError } from '../../src/errors/NotFoundError';
import { InternalServerError } from '../../src/errors/InternalServerError';
import { HttpStatusCode } from 'axios';

describe('PokemonService', () => {
    let pokemonService: PokemonService;
    let mockPokemonProvider: jest.Mocked<IPokemonProvider>;
    let mockTranslator: jest.Mocked<ITranslator>;
    let cacheService: CacheService;

    beforeEach(() => {
        cacheService = new CacheService();

        mockPokemonProvider = { getPokemon: jest.fn() };
        mockTranslator = { translate: jest.fn() };

        pokemonService = new PokemonService(
            mockPokemonProvider,
            mockTranslator,
            cacheService
        );
    });

    describe('getPokemon', () => {
        const mockPokemon: IPokemon = {
            name: 'pikachu',
            description: 'A mouse-like Pokémon with electric abilities.',
            habitat: 'forest',
            isLegendary: false,
        };

        it('should successfully return a pokemon when provider returns valid data', async () => {
            const pokemonName = 'pikachu';
            mockPokemonProvider.getPokemon.mockResolvedValue(mockPokemon);

            const result = await pokemonService.getPokemon(pokemonName);

            expect(result).toEqual(mockPokemon);
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledWith(pokemonName);
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledTimes(1);
        });

        it('should return cached pokemon on subsequent calls', async () => {
            const pokemonName = 'pikachu';
            mockPokemonProvider.getPokemon.mockResolvedValue(mockPokemon);

            const result1 = await pokemonService.getPokemon(pokemonName);
            const result2 = await pokemonService.getPokemon(pokemonName);

            expect(result1).toEqual(mockPokemon);
            expect(result2).toEqual(mockPokemon);
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledWith(pokemonName);
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledTimes(1); // Should only be called once
        });

        it('should throw NotFoundError when provider returns 404', async () => {
            const pokemonName = 'nonexistent';
            const error = {
                response: {
                    status: HttpStatusCode.NotFound,
                },
            };
            mockPokemonProvider.getPokemon.mockRejectedValue(error);

            await expect(pokemonService.getPokemon(pokemonName)).rejects.toThrow(
                new NotFoundError(`Pokemon not found — ${pokemonName}`)
            );

            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledWith(pokemonName);
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledTimes(1);
        });

        it('should throw InternalServerError when provider throws error with non-404 status code', async () => {
            const pokemonName = 'pikachu';
            const error = {
                response: {
                    status: HttpStatusCode.InternalServerError,
                },
            };
            mockPokemonProvider.getPokemon.mockRejectedValue(error);

            await expect(pokemonService.getPokemon(pokemonName)).rejects.toThrow(InternalServerError);

            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledWith(pokemonName);
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledTimes(1);
        });

        it('should throw InternalServerError when provider throws other errors', async () => {
            const pokemonName = 'pikachu';
            const error = new Error('Network error');
            mockPokemonProvider.getPokemon.mockRejectedValue(error);

            await expect(pokemonService.getPokemon(pokemonName)).rejects.toThrow(InternalServerError);
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledWith(pokemonName);
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledTimes(1);
        });

        it('should handle concurrent requests for the same pokemon', async () => {
            const pokemonName = 'pikachu';
            mockPokemonProvider.getPokemon.mockResolvedValue(mockPokemon);

            const promises = [
                pokemonService.getPokemon(pokemonName),
                pokemonService.getPokemon(pokemonName),
                pokemonService.getPokemon(pokemonName),
            ];
            const results = await Promise.all(promises);

            expect(results).toHaveLength(3);
            results.forEach(result => expect(result).toEqual(mockPokemon));
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledWith(pokemonName);
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledTimes(1); // Should only be called once due to promise deduplication
        });
    });

    describe('getTranslatedPokemon', () => {
        const mockPokemon: IPokemon = {
            name: 'pikachu',
            description: 'A mouse-like Pokémon with electric abilities.',
            habitat: 'forest',
            isLegendary: false,
        };

        beforeEach(() => {
            // Reset mocks for each test
            jest.clearAllMocks();
        });

        it.each([
            {
                habitat: 'forest',
                expectedMode: 'shakespeare' as const,
                pokemonName: 'bulbasaur',
                description: 'A grass-type Pokémon that flourishes in woodland environments.',
                translatedDescription: 'A verdant creature of botanical nature, dwelling amongst the trees, forsooth!'
            },
            {
                habitat: 'mountain',
                expectedMode: 'shakespeare' as const,
                pokemonName: 'geodude',
                description: 'A rock-type Pokémon found in mountainous regions and rocky terrains.',
                translatedDescription: 'A stony being from the highland peaks, steadfast and true!'
            },
            {
                habitat: 'sea',
                expectedMode: 'shakespeare' as const,
                pokemonName: 'magikarp',
                description: 'A water-type Pokémon that inhabits oceans, rivers, and lakes.',
                translatedDescription: 'A aquatic dweller of the briny deep, though humble in power!'
            },
            {
                habitat: 'cave',
                expectedMode: 'yoda' as const,
                pokemonName: 'zubat',
                description: 'A bat-like Pokémon that dwells in dark caves and underground passages.',
                translatedDescription: 'In darkness dwells, a creature of wings it is. Deep underground, its home lies.'
            },
            {
                habitat: 'urban',
                expectedMode: 'shakespeare' as const,
                pokemonName: 'meowth',
                description: 'A cat-like Pokémon often found in cities and towns near humans.',
                translatedDescription: 'A feline companion of the bustling streets, clever and quick of wit!'
            }
        ])('should translate $pokemonName from $habitat habitat using $expectedMode mode', async ({ habitat, expectedMode, pokemonName, description, translatedDescription }) => {
            const pokemon = {
                name: pokemonName,
                description,
                habitat,
                isLegendary: false,
            };

            mockPokemonProvider.getPokemon.mockResolvedValue(pokemon);
            mockTranslator.translate.mockResolvedValue(translatedDescription);

            const result = await pokemonService.getTranslatedPokemon(pokemonName);

            expect(result).toEqual({
                ...pokemon,
                description: translatedDescription,
            });
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledWith(pokemonName);
            expect(mockTranslator.translate).toHaveBeenCalledWith(description, expectedMode);
        });

        it('should return original description when translation fails', async () => {
            const pokemonName = 'pikachu';
            const translationError = new Error('Translation API error');
            mockPokemonProvider.getPokemon.mockResolvedValue(mockPokemon);
            mockTranslator.translate.mockRejectedValue(translationError);

            const result = await pokemonService.getTranslatedPokemon(pokemonName);

            expect(result).toEqual(mockPokemon); // Should return original description
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledWith(pokemonName);
            expect(mockTranslator.translate).toHaveBeenCalledWith(mockPokemon.description, 'shakespeare');
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledTimes(1);
            expect(mockTranslator.translate).toHaveBeenCalledTimes(1);
        });

        it('should return cached translated pokemon on subsequent calls', async () => {
            const pokemonName = 'pikachu';
            const translatedDescription = 'A mouse-like creature with electrical powers, forsooth!';
            mockPokemonProvider.getPokemon.mockResolvedValue(mockPokemon);
            mockTranslator.translate.mockResolvedValue(translatedDescription);

            const result1 = await pokemonService.getTranslatedPokemon(pokemonName);
            const result2 = await pokemonService.getTranslatedPokemon(pokemonName);

            const result3 = await pokemonService.getPokemon(pokemonName);
            const result4 = await pokemonService.getPokemon(pokemonName);

            const expectedResult = { ...mockPokemon, description: translatedDescription };
            
            expect(result1).toEqual(expectedResult);
            expect(result2).toEqual(expectedResult);
        
            expect(result3).toEqual(mockPokemon); // Cached with original description
            expect(result4).toEqual(mockPokemon); // Cached with original description

            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledWith(pokemonName);
            expect(mockTranslator.translate).toHaveBeenCalledWith(mockPokemon.description, 'shakespeare');
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledTimes(1); // Should only be called once
            expect(mockTranslator.translate).toHaveBeenCalledTimes(1); // Should only be called once
        });

        it('should propagate errors from getPokemon method', async () => {
            const pokemonName = 'nonexistent';
            const notFoundError = new NotFoundError(`Pokemon not found — ${pokemonName}`);
            mockPokemonProvider.getPokemon.mockRejectedValue({
                response: { status: HttpStatusCode.NotFound },
            });

            await expect(pokemonService.getTranslatedPokemon(pokemonName)).rejects.toThrow(notFoundError);
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledWith(pokemonName);
            expect(mockTranslator.translate).not.toHaveBeenCalled(); // Should not attempt translation
        });

        it('should handle concurrent requests for the same translated pokemon', async () => {
            const pokemonName = 'pikachu';
            const translatedDescription = 'A mouse-like creature with electrical powers, forsooth!';
            mockPokemonProvider.getPokemon.mockResolvedValue(mockPokemon);
            mockTranslator.translate.mockResolvedValue(translatedDescription);

            const promises = [
                pokemonService.getTranslatedPokemon(pokemonName),
                pokemonService.getTranslatedPokemon(pokemonName),
                pokemonService.getTranslatedPokemon(pokemonName),
            ];
            const results = await Promise.all(promises);

            const expectedResult = { ...mockPokemon, description: translatedDescription };
            expect(results).toHaveLength(3);
            results.forEach(result => expect(result).toEqual(expectedResult));
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledWith(pokemonName);
            expect(mockTranslator.translate).toHaveBeenCalledWith(mockPokemon.description, 'shakespeare');
            expect(mockPokemonProvider.getPokemon).toHaveBeenCalledTimes(1); // Should only be called once
            expect(mockTranslator.translate).toHaveBeenCalledTimes(1); // Should only be called once
        });
    });
});