import express, { Express, Router } from 'express';
import { errorHandler } from './middlewares/errorHandler';
import { PokemonController } from './controllers/PokemonController';
import { IPokemonService } from './services/pokemon/types';

export function createApp(pokemonService: IPokemonService): Express {
    const pokemonController = new PokemonController(Router(), pokemonService);

    const app = express();
    app.use(express.json());
    app.use(pokemonController.path, pokemonController.router);
    app.use(errorHandler);

    return app;
}