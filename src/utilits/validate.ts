import { RequestHandler } from 'express';
import { ZodSchema } from 'zod';
 
type ValidateTarget = 'body' | 'query' | 'params';

type Validate = (
    schema:ZodSchema,target:ValidateTarget = 'body'
): RequestHandler => {
    (req, res, next) => {
        const result = schema.safeParse(req[target]);
        if (!result.success) {
            next(result.error);
            return;
        }
    }
    (req as any)[target] = result.data;
    next();
}