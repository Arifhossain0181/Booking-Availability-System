import { Router } from 'express';
import { resourceController } from './resource.controller';
import { authenticate, authorize, validate } from '../../middleware/index';
import { createResourceSchema, updateResourceSchema } from './resource.validator';

const router = Router();

// All resource routes require authentication
router.use(authenticate);

router.get('/', resourceController.list);
router.get('/:id', resourceController.getById);

// Only admins can create/update/delete resources
router.post('/', authorize('ORG_ADMIN'), validate(createResourceSchema), resourceController.create);
router.patch('/:id', authorize('ORG_ADMIN'), validate(updateResourceSchema), resourceController.update);
router.delete('/:id', authorize('ORG_ADMIN'), resourceController.delete);

export default router;