import { AxiosInstance } from 'axios';
import { PokeAPIService } from '../../src/services/apis/pokeapi/PokeAPIService';
import { IGetPokemonSpeciesResponse } from '../../src/services/apis/pokeapi/types';
import { IPokemon } from '../../src/shared/types';

describe('PokeAPIService', () => {
    const mockAxiosClient = { get: jest.fn() };
    const service = new PokeAPIService(mockAxiosClient as unknown as jest.Mocked<AxiosInstance>);

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('getPokemon', () => {
        it('should successfully get pokemon data and map response correctly', async () => {
            const mockResponse: IGetPokemonSpeciesResponse = {
                name: 'pikachu',
                flavor_text_entries: [
                    {
                        flavor_text: 'When several of\nthese POKéMON\ngather, their\felectricity could\rbuild and cause\tlightning storms.',
                        language: { name: 'en', url: 'https://pokeapi.co/api/v2/language/9/' }
                    }
                ],
                habitat: { name: 'forest', url: 'https://pokeapi.co/api/v2/pokemon-habitat/2/' },
                is_legendary: false
            };

            mockAxiosClient.get.mockResolvedValue({ data: mockResponse });

            const result: IPokemon = await service.getPokemon('pikachu');

            expect(mockAxiosClient.get).toHaveBeenCalledWith('/pokemon-species/pikachu');
            expect(mockAxiosClient.get).toHaveBeenCalledTimes(1);

            expect(result).toEqual({
                name: 'pikachu',
                description: 'When several of these POKéMON gather, their electricity could build and cause lightning storms.',
                habitat: 'forest',
                isLegendary: false
            });
        });

        it('should handle pokemon with no English flavor text', async () => {
            const mockResponse: IGetPokemonSpeciesResponse = {
                name: 'charizard',
                flavor_text_entries: [
                    {
                        flavor_text: 'Charizard flies around the sky in search of powerful opponents.',
                        language: { name: 'es', url: 'https://pokeapi.co/api/v2/language/7/' }
                    }
                ],
                habitat: { name: 'mountain', url: 'https://pokeapi.co/api/v2/pokemon-habitat/4/' },
                is_legendary: false
            };

            mockAxiosClient.get.mockResolvedValue({ data: mockResponse });

            const result: IPokemon = await service.getPokemon('charizard');

            expect(result).toEqual({
                name: 'charizard',
                description: 'Unknown',
                habitat: 'mountain',
                isLegendary: false
            });
        });

        it('should handle pokemon with empty flavor text entries', async () => {
            const mockResponse: IGetPokemonSpeciesResponse = {
                name: 'mew',
                flavor_text_entries: [],
                habitat: { name: 'rare', url: 'https://pokeapi.co/api/v2/pokemon-habitat/5/' },
                is_legendary: true
            };

            mockAxiosClient.get.mockResolvedValue({ data: mockResponse });

            const result: IPokemon = await service.getPokemon('mew');

            expect(result).toEqual({
                name: 'mew',
                description: 'Unknown',
                habitat: 'rare',
                isLegendary: true
            });
        });

        it('should handle pokemon with null flavor text entries', async () => {
            const mockResponse: IGetPokemonSpeciesResponse = {
                name: 'mewtwo',
                flavor_text_entries: null,
                habitat: null,
                is_legendary: true
            };

            mockAxiosClient.get.mockResolvedValue({ data: mockResponse });

            const result: IPokemon = await service.getPokemon('mewtwo');

            expect(result).toEqual({
                name: 'mewtwo',
                description: 'Unknown',
                habitat: 'unknown',
                isLegendary: true
            });
        });

        it('should handle pokemon with missing data fields and use defaults', async () => {
            const mockResponse: IGetPokemonSpeciesResponse = {
                // name is missing
                flavor_text_entries: [
                    {
                        flavor_text: 'A mysterious pokemon.',
                        language: { name: 'en', url: 'https://pokeapi.co/api/v2/language/9/' }
                    }
                ],
                // habitat is missing
                // is_legendary is missing
            };

            mockAxiosClient.get.mockResolvedValue({ data: mockResponse });

            const result: IPokemon = await service.getPokemon('missingno');

            expect(result).toEqual({
                name: 'missingno', // should use the input name when response name is missing
                description: 'A mysterious pokemon.',
                habitat: 'unknown', // default when habitat is missing
                isLegendary: false // default when is_legendary is missing
            });
        });

        it('should handle multiple English flavor text entries and use the first one', async () => {
            const mockResponse: IGetPokemonSpeciesResponse = {
                name: 'bulbasaur',
                flavor_text_entries: [
                    {
                        flavor_text: 'A strange seed was planted on its back at birth.',
                        language: { name: 'en', url: 'https://pokeapi.co/api/v2/language/9/' }
                    },
                    {
                        flavor_text: 'Another English description.',
                        language: { name: 'en', url: 'https://pokeapi.co/api/v2/language/9/' }
                    }
                ],
                habitat: { name: 'grassland', url: 'https://pokeapi.co/api/v2/pokemon-habitat/3/' },
                is_legendary: false
            };

            mockAxiosClient.get.mockResolvedValue({ data: mockResponse });

            const result: IPokemon = await service.getPokemon('bulbasaur');

            expect(result).toEqual({
                name: 'bulbasaur',
                description: 'A strange seed was planted on its back at birth.',
                habitat: 'grassland',
                isLegendary: false
            });
        });

        it('should clean up whitespace characters in flavor text', async () => {
            const mockResponse: IGetPokemonSpeciesResponse = {
                name: 'squirtle',
                flavor_text_entries: [
                    {
                        flavor_text: 'After birth,\n\nits back\f\fswells and\r\rhardens\t\tinto a shell.',
                        language: { name: 'en', url: 'https://pokeapi.co/api/v2/language/9/' }
                    }
                ],
                habitat: { name: 'waters-edge', url: 'https://pokeapi.co/api/v2/pokemon-habitat/9/' },
                is_legendary: false
            };

            mockAxiosClient.get.mockResolvedValue({ data: mockResponse });

            const result: IPokemon = await service.getPokemon('squirtle');

            expect(result).toEqual({
                name: 'squirtle',
                description: 'After birth, its back swells and hardens into a shell.',
                habitat: 'waters-edge',
                isLegendary: false
            });
        });

        it('should retry on transient errors and eventually succeed', async () => {
            const mockResponse: IGetPokemonSpeciesResponse = {
                name: 'geodude',
                flavor_text_entries: [
                    {
                        flavor_text: 'Found in fields and mountains.',
                        language: { name: 'en', url: 'https://pokeapi.co/api/v2/language/9/' }
                    }
                ],
                habitat: { name: 'mountain', url: 'https://pokeapi.co/api/v2/pokemon-habitat/4/' },
                is_legendary: false
            };

            // First two calls fail with 5xx error, third succeeds
            const serverError = { response: { status: 502 } };
            mockAxiosClient.get
                .mockRejectedValueOnce(serverError)
                .mockRejectedValueOnce(serverError)
                .mockResolvedValueOnce({ data: mockResponse });

            const result: IPokemon = await service.getPokemon('geodude');

            expect(mockAxiosClient.get).toHaveBeenCalledTimes(3);
            expect(mockAxiosClient.get).toHaveBeenCalledWith('/pokemon-species/geodude');
            expect(result).toEqual({
                name: 'geodude',
                description: 'Found in fields and mountains.',
                habitat: 'mountain',
                isLegendary: false
            });
        });

        it('should throw error after max retry attempts', async () => {
            const serverError = { response: { status: 503 } };
            mockAxiosClient.get.mockRejectedValue(serverError);

            await expect(service.getPokemon('unknown')).rejects.toEqual(serverError);
            expect(mockAxiosClient.get).toHaveBeenCalledTimes(3); // MAX_ATTEMPTS = 3
        });

        it('should not retry on non-transient errors', async () => {
            const clientError = { response: { status: 404 } };
            mockAxiosClient.get.mockRejectedValue(clientError);

            await expect(service.getPokemon('notfound')).rejects.toEqual(clientError);
            expect(mockAxiosClient.get).toHaveBeenCalledTimes(1); // No retries for 4xx errors
        });

        it('should handle empty response gracefully', async () => {
            const mockResponse: IGetPokemonSpeciesResponse = {};

            mockAxiosClient.get.mockResolvedValue({ data: mockResponse });

            const result: IPokemon = await service.getPokemon('empty');

            expect(result).toEqual({
                name: 'empty',
                description: 'Unknown',
                habitat: 'unknown',
                isLegendary: false
            });
        });
    });
});