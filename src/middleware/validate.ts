import { ZodSchema } from 'zod';
import { Request, Response, NextFunction } from 'express';

export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // For GET requests, validate query parameters; for other methods, validate body
    const dataToValidate = req.method === 'GET' ? req.query : req.body;
    
    const result = schema.safeParse(dataToValidate);
    if (!result.success) {
      // Format Zod errors into a readable shape
      const errors = result.error.issues.map((e: any) => ({
        field: e.path.join('.'),
        message: e.message,
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }
    
    // Store parsed data where the controller can access it
    // For GET: store in body (safe since GET has no body)
    // For POST/PATCH: replace body with parsed data
    req.body = result.data;
    return next();
  };
};