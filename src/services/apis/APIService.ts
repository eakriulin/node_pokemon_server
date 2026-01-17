import { TRANSIENT_NETWORK_ERROR_CODES } from '../../shared/constants';

export abstract class APIService {
    protected readonly MAX_ATTEMPTS = 3;

    protected async withRetry<T>(fn: () => Promise<T>, attemptsCount = 1): Promise<T> {
        try {
            return await fn();
        } catch (err) {
            const isTransientError = this.checkErrorIsTransient(err);

            if (isTransientError && attemptsCount < this.MAX_ATTEMPTS) {
                return this.withRetry(fn, attemptsCount + 1);
            }

            throw err;
        }
    }

    protected checkErrorIsTransient(err: any): boolean {
        // 5xx server errors
        if (err.response?.status) {
            return err.response.status >= 500;
        }

        // Network-level errors
        if (err.code) {
            return TRANSIENT_NETWORK_ERROR_CODES.includes(err.code);
        }

        // Axios timeout
        if (typeof err.message === 'string' && err.message.includes('timeout')) {
            return true;
        }

        return false;
    }
}