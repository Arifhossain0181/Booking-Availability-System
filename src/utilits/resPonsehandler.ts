
import { Response } from 'express';

interface APiResponse<T = unknown> {
    success: boolean;
    message: string;
    data?: T;
    errors?: unknown;
}


export const sendSuccess = <T>(res: Response, data: T, message = 'Success', statusCode = 200): Response =>
  res.status(statusCode).json({ success: true, message, data } as APiResponse<T>);

    
export const sendError = (res: Response, message = 'Error', errors?: unknown, statusCode = 500): Response =>
  res.status(statusCode).json({ success: false, message, errors } as APiResponse);

export const sendCreated = <T>(res: Response, data: T, message = 'Created successfully'): Response =>
  sendSuccess(res, data, message, 201);