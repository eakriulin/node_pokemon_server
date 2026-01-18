import { Router, Request, Response, NextFunction } from 'express';
import { IPokemonService } from '../services/pokemon/types';
import { validateNoQueryOrBody } from '../middlewares/validateNoQueryOrBody';
import { BadRequestError } from '../errors/BadRequestError';

export class PokemonController {
    public readonly path = '/pokemon';

    private readonly NAME_MAX_LENGTH = 50;

    constructor(
        public readonly router: Router,
        private readonly pokemonService: IPokemonService,
    ) {
        this.router.get('/translated/:name', validateNoQueryOrBody, async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { name } = req.params;

                this.validatePokemonName(name);

                res.json(await this.pokemonService.getTranslatedPokemon(name as string));
            } catch (err) {
                next(err);
            }
        });

        this.router.get('/:name', validateNoQueryOrBody, async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { name } = req.params;

                this.validatePokemonName(name);

                res.json(await this.pokemonService.getPokemon(name as string));
            } catch (err) {
                next(err);
            }
        });
    }

    private validatePokemonName(name: string | string[]): void {
        if (typeof name !== 'string' || name.length === 0 || name.length > this.NAME_MAX_LENGTH || name === ':name' || name === 'translated') {
            throw new BadRequestError(`Pokemon name should be a string between 1 and ${this.NAME_MAX_LENGTH} characters long`);
        }
        
        if (!/^[a-zA-Z0-9]+$/.test(name)) {
            throw new BadRequestError('Pokemon name should contain only alphanumeric characters');
        }
    }
}