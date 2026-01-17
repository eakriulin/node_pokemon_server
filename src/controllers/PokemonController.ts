import { Router, Request, Response, NextFunction } from "express";
import { IPokemonService } from "../services/pokemon/types";

export class PokemonController {
    public readonly path = '/pokemon';

    constructor(
        public readonly router: Router,
        private readonly pokemonService: IPokemonService,
    ) {
        this.router.get('/translated/:name', async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { name } = req.params; 
                res.json(await this.pokemonService.getTranslatedPokemon(name as string));
            } catch (err) {
                next(err);
            }
        });

        this.router.get('/:name', async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { name } = req.params;
                res.json(await this.pokemonService.getPokemon(name as string));
            } catch (err) {
                next(err);
            }
        });
    }
}