import request from 'supertest';
import { Express } from 'express';
import { createApp } from '../../src/app';
import { IPokemonService } from '../../src/services/pokemon/types';
import { IPokemon } from '../../src/shared/types';
import { NotFoundError } from '../../src/errors/NotFoundError';
import { InternalServerError } from '../../src/errors/InternalServerError';

describe('PokemonController', () => {
    let app: Express;
    let mockPokemonService: jest.Mocked<IPokemonService>;

    const mockPokemon: IPokemon = {
        name: 'pikachu',
        description: 'When several of these Pokémon gather, their electricity could build and cause lightning storms.',
        habitat: 'forest',
        isLegendary: false
    };

    const mockTranslatedPokemon: IPokemon = {
        name: 'pikachu',
        description: 'Gather several of these pokémon,  their electricity could build and cause lightning storms,  when.',
        habitat: 'forest',
        isLegendary: false
    };

    beforeEach(() => {
        // Create a mock pokemon service
        mockPokemonService = {
            getPokemon: jest.fn(),
            getTranslatedPokemon: jest.fn()
        };

        // Create the app with the mocked service
        app = createApp(mockPokemonService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /pokemon/:name', () => {
        it('should return pokemon data for valid name', async () => {
            mockPokemonService.getPokemon.mockResolvedValue(mockPokemon);

            const response = await request(app)
                .get('/pokemon/pikachu')
                .expect(200);

            expect(response.body).toEqual(mockPokemon);
            expect(mockPokemonService.getPokemon).toHaveBeenCalledWith('pikachu');
        });

        it('should handle pokemon not found', async () => {
            mockPokemonService.getPokemon.mockRejectedValue(new NotFoundError('Pokemon not found'));

            const response = await request(app)
                .get('/pokemon/nonexistent')
                .expect(404);

            expect(response.body).toEqual({ message: 'Pokemon not found' });
            expect(mockPokemonService.getPokemon).toHaveBeenCalledWith('nonexistent');
        });

        it('should handle internal server error', async () => {
            mockPokemonService.getPokemon.mockRejectedValue(new InternalServerError('Service unavailable'));

            const response = await request(app)
                .get('/pokemon/pikachu')
                .expect(500);

            expect(response.body).toEqual({ message: 'Service unavailable' });
        });

        it('should handle unexpected errors', async () => {
            mockPokemonService.getPokemon.mockRejectedValue(new Error('Unexpected error'));

            const response = await request(app)
                .get('/pokemon/pikachu')
                .expect(500);

            expect(response.body).toEqual({ message: 'Something went wrong, please try again later' });
        });

        describe('name validation', () => {
            it('should reject empty name', async () => {
                const response = await request(app)
                    .get('/pokemon/')
                    .expect(404); // Express router returns 404 for empty param
            });

            it('should reject long names', async () => {
                const longName = 'a'.repeat(51);
                
                const response = await request(app)
                    .get(`/pokemon/${longName}`)
                    .expect(400);

                expect(response.body.message).toEqual(expect.any(String));
            });

            it('should reject name with special characters', async () => {
                const response = await request(app)
                    .get('/pokemon/pikachu@123')
                    .expect(400);

                expect(response.body.message).toEqual(expect.any(String));
            });

            it('should reject name with spaces', async () => {
                const response = await request(app)
                    .get('/pokemon/pikachu raichu')
                    .expect(400);

                expect(response.body.message).toEqual(expect.any(String));
            });

            it('should accept valid alphanumeric names', async () => {
                mockPokemonService.getPokemon.mockResolvedValue(mockPokemon);

                await request(app)
                    .get('/pokemon/pikachu123')
                    .expect(200);

                expect(mockPokemonService.getPokemon).toHaveBeenCalledWith('pikachu123');
            });
        });

        describe('middleware validation', () => {
            it('should reject request with query parameters', async () => {
                const response = await request(app)
                    .get('/pokemon/pikachu?filter=type')
                    .expect(400);

                expect(response.body.message).toBe('Query parameters not allowed');
                expect(mockPokemonService.getPokemon).not.toHaveBeenCalled();
            });

            it('should reject request with body', async () => {
                const response = await request(app)
                    .get('/pokemon/pikachu')
                    .send({ data: 'some data' })
                    .expect(400);

                expect(response.body.message).toBe('Body not allowed');
                expect(mockPokemonService.getPokemon).not.toHaveBeenCalled();
            });

            it('should reject request with both query parameters and body', async () => {
                const response = await request(app)
                    .get('/pokemon/pikachu?filter=type')
                    .send({ data: 'some data' })
                    .expect(400);

                expect(response.body.message).toBe('Query parameters not allowed');
                expect(mockPokemonService.getPokemon).not.toHaveBeenCalled();
            });
        });
    });

    describe('GET /pokemon/translated/:name', () => {
        it('should return translated pokemon data for valid name', async () => {
            mockPokemonService.getTranslatedPokemon.mockResolvedValue(mockTranslatedPokemon);

            const response = await request(app)
                .get('/pokemon/translated/pikachu')
                .expect(200);

            expect(response.body).toEqual(mockTranslatedPokemon);
            expect(mockPokemonService.getTranslatedPokemon).toHaveBeenCalledWith('pikachu');
        });

        it('should handle pokemon not found', async () => {
            mockPokemonService.getTranslatedPokemon.mockRejectedValue(new NotFoundError('Pokemon not found'));

            const response = await request(app)
                .get('/pokemon/translated/nonexistent')
                .expect(404);

            expect(response.body).toEqual({ message: 'Pokemon not found' });
            expect(mockPokemonService.getTranslatedPokemon).toHaveBeenCalledWith('nonexistent');
        });

        it('should handle internal server error', async () => {
            mockPokemonService.getTranslatedPokemon.mockRejectedValue(new InternalServerError('Translation service unavailable'));

            const response = await request(app)
                .get('/pokemon/translated/pikachu')
                .expect(500);

            expect(response.body).toEqual({ message: 'Translation service unavailable' });
        });

        describe('name validation', () => {
            it('should reject request without name parameter', async () => {
                const response = await request(app)
                    .get('/pokemon/translated/')
                    .expect(400);

                expect(response.body.message).toEqual(expect.any(String));
                expect(mockPokemonService.getPokemon).not.toHaveBeenCalled();
            });

            it('should reject long names', async () => {
                const longName = 'a'.repeat(51);
                
                const response = await request(app)
                    .get(`/pokemon/translated/${longName}`)
                    .expect(400);

                expect(response.body.message).toEqual(expect.any(String));
            });

            it('should reject name with special characters', async () => {
                const response = await request(app)
                    .get('/pokemon/translated/pikachu@123')
                    .expect(400);

                expect(response.body.message).toEqual(expect.any(String));
            });

            it('should accept valid alphanumeric names', async () => {
                mockPokemonService.getTranslatedPokemon.mockResolvedValue(mockTranslatedPokemon);

                await request(app)
                    .get('/pokemon/translated/mewtwo2')
                    .expect(200);

                expect(mockPokemonService.getTranslatedPokemon).toHaveBeenCalledWith('mewtwo2');
            });
        });

        describe('middleware validation', () => {
            it('should reject request with query parameters', async () => {
                const response = await request(app)
                    .get('/pokemon/translated/pikachu?mode=yoda')
                    .expect(400);

                expect(response.body.message).toBe('Query parameters not allowed');
                expect(mockPokemonService.getTranslatedPokemon).not.toHaveBeenCalled();
            });

            it('should reject request with body', async () => {
                const response = await request(app)
                    .get('/pokemon/translated/pikachu')
                    .send({ mode: 'shakespeare' })
                    .expect(400);

                expect(response.body.message).toBe('Body not allowed');
                expect(mockPokemonService.getTranslatedPokemon).not.toHaveBeenCalled();
            });

                        it('should reject request with both query parameters and body', async () => {
                const response = await request(app)
                    .get('/pokemon/translated/pikachu?filter=type')
                    .send({ data: 'some data' })
                    .expect(400);

                expect(response.body.message).toBe('Query parameters not allowed');
                expect(mockPokemonService.getTranslatedPokemon).not.toHaveBeenCalled();
            });
        });
    });
});