import express, { Router } from 'express';
import { PokemonController } from './controllers/PokemonController';
import { PokemonService } from './services/pokemon/PokemonService';

if (require.main === module) {
    const pokemonService = new PokemonService();
    const pokemonController = new PokemonController(Router(), pokemonService);

    const app = express();
    app.use(express.json());

    app.use(pokemonController.path, pokemonController.router);

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}