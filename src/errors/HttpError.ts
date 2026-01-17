export class HttpError extends Error {
    constructor(message: string, public readonly statusCode: number) {
        super(message);
        this.name = 'HttpError';
        this.statusCode = statusCode;

        // Maintains proper stack trace for where our error was thrown (only available on V8)
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, HttpError);
        }
    }
}