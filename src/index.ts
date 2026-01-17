import express, { Router } from 'express';
import { errorHandler } from './middlewares/errorHandler';
import { PokemonController } from './controllers/PokemonController';
import { PokemonService } from './services/pokemon/PokemonService';
import { PokeAPIClientFactory } from './services/apis/pokeapi/PokeAPIClient';
import { PokeAPIService } from './services/apis/pokeapi/PokeAPIService';
import { FunTranslationsService } from './services/apis/funtranslations/FunTranslationsService';
import { FunTranslationsClientFactory } from './services/apis/funtranslations/FunTranslationsClients';
import { CacheService } from './services/cache/CacheService';
import { log } from './shared/log';

if (require.main === module) {
    const pokeAPIService = new PokeAPIService(PokeAPIClientFactory());
    const funTranslationsService = new FunTranslationsService(FunTranslationsClientFactory());
    const cacheService = new CacheService();

    const pokemonService = new PokemonService(pokeAPIService, funTranslationsService, cacheService);

    const pokemonController = new PokemonController(Router(), pokemonService);

    const app = express();
    app.use(express.json());

    app.use(pokemonController.path, pokemonController.router);

    app.use(errorHandler);

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
        log.info({ msg: `Server is running on port ${PORT}` });
    });
}