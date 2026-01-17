import { AxiosInstance, AxiosResponse } from 'axios';
import { APIService } from '../APIService';
import { ITranslateResponse } from './types';
import { ITranslator, TranslationMode } from '../../../shared/types';

export class FunTranslationsService extends APIService implements ITranslator {
    constructor(private readonly client: AxiosInstance) {
        super();
    }

    public async translate(text: string, mode: TranslationMode): Promise<string> {
        const {data} = await this.withRetry<AxiosResponse<ITranslateResponse>>(() => this.client.post(`/translate/${mode}`, {text})).catch((err) => {
            console.log({err});
            throw new Error('Failed to translate');
        });

        return data.contents?.translated || text;
    }
}