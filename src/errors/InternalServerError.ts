import { HttpStatusCode } from 'axios';
import { HttpError } from './HttpError';

export class InternalServerError extends HttpError {
    constructor(message: string = 'Something went wrong, please try again later') {
        super(message, HttpStatusCode.InternalServerError);
        this.name = 'InternalServerError';
    }
}
