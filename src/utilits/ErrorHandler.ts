import { Request, Response, NextFunction } from 'express';
import { sendError } from './resPonsehandler'; 
import { ZodError } from 'zod';
import { APPError } from './APPError';

const errorHandler =(
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction): Response => {
        //Zod validation error

        if(err instanceof ZodError){
            const errors = err.issues.map((error) => ({
                field: error.path.join('.'),
                message: error.message,
            }));
            return res.status(400).json({ success: false, message: 'Validation Error', errors });
        }

        //known error 
        if(err instanceof  APPError){
             return sendError(res, err.message, undefined, (err as APPError).statusCode)            
        } 
       // Mongoose duplicate key error
  if ((err as NodeJS.ErrnoException).name === 'MongoServerError' && (err as any).code === 11000) {
    const field = Object.keys((err as any).keyValue || {})[0] || 'field';
    return sendError(res, `Duplicate value for ${field}`, undefined, 409);
  }
 
  // Mongoose  (invalid ObjectId)
  if (err.name === 'CastError') {
    return sendError(res, 'Invalid ID format', undefined, 400);
  }
 
  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return sendError(res, 'Invalid token', undefined, 401);
  }
  if (err.name === 'TokenExpiredError') {
    return sendError(res, 'Token expired', undefined, 401);
  }
 
  // Unknown /
  console.error(' Unhandled error:', err);
  const message =
    process.env.NODE_ENV === 'development' ? err.message : 'Internal server error';
 
  return sendError(res, message, undefined, 500);
};
 
export default errorHandler;
 