import { HttpStatusCode } from 'axios';
import { HttpError } from './HttpError';

export class NotFoundError extends HttpError {
    constructor(message: string = 'Resource not found') {
        super(message, HttpStatusCode.NotFound);
        this.name = 'NotFoundError';
    }
}
