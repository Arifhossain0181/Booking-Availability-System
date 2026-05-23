
export class APPError extends Error {
  public readonly statusCode: number;
    public readonly isOperational: boolean;

    constructor(message :string, statusCode:number ,isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;

        // maintance ProPer tyPe chain
        Object.setPrototypeOf(this, APPError.prototype);
        Error.captureStackTrace(this, this.constructor);
    }


}  
export  class NotFoundError extends APPError {
    constructor(resource= "resource") {
        super(`${resource} not found`, 404);
    }
} 
export class UnauthorizedError extends APPError {
    constructor(message = "Unauthorized") {
        super(message, 401);
    }   
}
export class BadRequestError extends APPError {
    constructor(message = "Bad Request") {
        super(message, 400);
    }
}
export class ForbiddenError extends APPError {
    constructor(message = "Forbidden") {
        super(message, 403);
    }
}
export class ConflictError extends APPError {
    constructor(message = "Conflict") {
        super(message, 409);
    }
}
export class ValidationError extends APPError {
    constructor(message = "Validation Error") {
        super(message, 422);
    }   
} 
