import { Router } from 'express';
import { bookingController } from './booking.controller';
import { authenticate, authorize, validate } from '../../middleware/index';
import { createBookingSchema, availabilityQuerySchema } from './booking.validation';

const router = Router();

router.use(authenticate);

router.get(
    '/availability',
    validate(availabilityQuerySchema),
    bookingController.getAvailability
);

router.get('/', bookingController.list);
router.post('/', validate(createBookingSchema), bookingController.create);
router.patch('/:id/cancel', bookingController.cancel);

export default router;