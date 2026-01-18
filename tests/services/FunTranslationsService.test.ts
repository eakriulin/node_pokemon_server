import { AxiosInstance } from 'axios';
import { FunTranslationsService } from '../../src/services/apis/funtranslations/FunTranslationsService';
import { ITranslateResponse } from '../../src/services/apis/funtranslations/types';
import { TranslationMode } from '../../src/shared/types';

describe('FunTranslationsService', () => {
    const mockAxiosClient = { post: jest.fn() };
    const service = new FunTranslationsService(mockAxiosClient as unknown as AxiosInstance);

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('translate', () => {
        it('should successfully translate text using yoda mode', async () => {
            const inputText = 'Hello, how are you?';
            const translatedText = 'How are you, hello?';
            const mode: TranslationMode = 'yoda';
            
            const mockResponse: ITranslateResponse = {
                success: { total: 1 },
                contents: {
                    translated: translatedText,
                    text: inputText
                }
            };

            mockAxiosClient.post.mockResolvedValueOnce({ data: mockResponse });

            const result = await service.translate(inputText, mode);

            expect(result).toBe(translatedText);
            expect(mockAxiosClient.post).toHaveBeenCalledWith('/translate/yoda', { text: inputText });
            expect(mockAxiosClient.post).toHaveBeenCalledTimes(1);
        });

        it('should successfully translate text using shakespeare mode', async () => {
            const inputText = 'Good morning';
            const translatedText = 'Good morrow';
            const mode: TranslationMode = 'shakespeare';

            const mockResponse: ITranslateResponse = {
                success: { total: 1 },
                contents: {
                    translated: translatedText,
                    text: inputText
                }
            };

            mockAxiosClient.post.mockResolvedValueOnce({ data: mockResponse });

            const result = await service.translate(inputText, mode);

            expect(result).toBe(translatedText);
            expect(mockAxiosClient.post).toHaveBeenCalledWith('/translate/shakespeare', { text: inputText });
            expect(mockAxiosClient.post).toHaveBeenCalledTimes(1);
        });

        it('should return original text when translation is empty', async () => {
            const inputText = 'Hello world';
            const mode: TranslationMode = 'yoda';

            const mockResponse: ITranslateResponse = {
                success: { total: 1 },
                contents: {
                    translated: ''
                }
            };

            mockAxiosClient.post.mockResolvedValueOnce({ data: mockResponse });

            const result = await service.translate(inputText, mode);

            expect(result).toBe(inputText);
            expect(mockAxiosClient.post).toHaveBeenCalledWith('/translate/yoda', { text: inputText });
            expect(mockAxiosClient.post).toHaveBeenCalledTimes(1);
        });

        it('should return original text when contents is undefined', async () => {
            const inputText = 'Hello world';
            const mode: TranslationMode = 'shakespeare';

            mockAxiosClient.post.mockResolvedValueOnce({ data: {} });

            const result = await service.translate(inputText, mode);

            expect(result).toBe(inputText);
        });

        it('should return original text when translated field is undefined', async () => {
            const inputText = 'Test message';
            const mode: TranslationMode = 'yoda';
            
            const mockResponse: ITranslateResponse = {
                contents: {
                    text: inputText
                }
            };

            mockAxiosClient.post.mockResolvedValueOnce({ data: mockResponse });

            const result = await service.translate(inputText, mode);

            expect(result).toBe(inputText);
        });

        it('should retry on 5xx server error and eventually succeed', async () => {
            const inputText = 'Retry test';
            const translatedText = 'Test retry';
            const mode: TranslationMode = 'yoda';

            const serverError = {
                response: { status: 500 },
                message: 'Internal Server Error'
            };

            const mockSuccessResponse: ITranslateResponse = {
                contents: {
                    translated: translatedText
                }
            };

            mockAxiosClient.post
                .mockRejectedValueOnce(serverError)
                .mockRejectedValueOnce(serverError)
                .mockResolvedValueOnce({ data: mockSuccessResponse });

            const result = await service.translate(inputText, mode);

            expect(result).toBe(translatedText);
            expect(mockAxiosClient.post).toHaveBeenCalledTimes(3);
        });

        it('should throw error after maximum retry attempts', async () => {
            const inputText = 'Max retry test';
            const mode: TranslationMode = 'yoda';

            const serverError = {
                response: { status: 503 },
                message: 'Service Unavailable'
            };

            mockAxiosClient.post.mockRejectedValue(serverError);

            await expect(service.translate(inputText, mode)).rejects.toEqual(serverError);
            expect(mockAxiosClient.post).toHaveBeenCalledTimes(3); // Should retry 3 times
        });

        it('should throw error immediately for non-transient errors (4xx)', async () => {
            const inputText = 'Bad request test';
            const mode: TranslationMode = 'shakespeare';

            const clientError = {
                response: { status: 400 },
                message: 'Bad Request'
            };

            mockAxiosClient.post.mockRejectedValueOnce(clientError);

            await expect(service.translate(inputText, mode)).rejects.toEqual(clientError);
            expect(mockAxiosClient.post).toHaveBeenCalledTimes(1); // Should not retry
        });
    });
});