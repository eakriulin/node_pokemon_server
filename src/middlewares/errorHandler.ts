import { HttpStatusCode } from 'axios';
import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../errors/HttpError';
import { log } from '../shared/log';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction): void => {
    if (err instanceof HttpError) {
        res.status(err.statusCode).json({ message: err.message });
        return;
    }

    log.error({ msg: 'Unexpected error', err });

    res.status(HttpStatusCode.InternalServerError).json({ message: 'Something went wrong, please try again later' });
};
