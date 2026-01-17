import { Request, Response, NextFunction } from 'express';
import { BadRequestError } from '../errors/BadRequestError';

export const validateNoQueryOrBody = (req: Request, res: Response, next: NextFunction): void => {
    if (req.query && Object.keys(req.query).length > 0) {
        throw new BadRequestError('Query parameters not allowed');
    }

    if (req.body && Object.keys(req.body).length > 0) {
        throw new BadRequestError('Body not allowed');
    }

    next();
};
