
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware';
import { bookingService } from './booking.service';
import { availabilityService } from '../../Avaliability/availability.service';
import { sendSuccess } from '../../utilits/resPonsehandler';

export const bookingController = {
    async create (req:AuthenticatedRequest, res: Response, next: NextFunction){

        try{
            const booking = await bookingService.create(
                req.user!.orgId,
                req.user!.userId,
                req.body
            )
            sendSuccess(res, booking, 'Booking created successfully', 201);
        } catch (error) {
            next(error);
        }
    },
    async list (req:AuthenticatedRequest, res: Response, next: NextFunction){
        try{
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 20;
            
            const result = await bookingService.list(
                req.user!.orgId,
                req.user!.userId,
                req.user!.role,
                page,
                limit
            );
            sendSuccess(res, result, 'Bookings retrieved successfully');

        } catch (error) {   
            next(error);
        }
    } ,
     async cancel(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const booking = await bookingService.cancel(
        req.user!.orgId,
        req.user!.userId,
        req.user!.role,
        req.params.id as string
      );
      sendSuccess(res, booking, 'Booking cancelled');
    } catch (err) { next(err); }
  }, 
    async getAvailability(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { resourceId, date, durationMinutes, slotStepMinutes } = req.body;
 
      const slots = await availabilityService.getAvailableSlots({
        orgId: req.user!.orgId,
        resourceId,
        date,
        durationMinutes,
        slotStepMinutes: slotStepMinutes || 30,
      });
 
      sendSuccess(res, { date, resourceId, slots, totalSlots: slots.length });
    } catch (err) { next(err); }
  },
};