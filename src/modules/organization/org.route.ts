import { Router } from 'express';
import { orgController } from './org.controller';
import { authenticate, authorize, validate } from '../../middleware/index';
import { createOrgSchema, updateOrgSchema } from './org.validator';

const router = Router();

// Public — create org (during onboarding)
router.post('/', validate(createOrgSchema), orgController.create);

// Protected — must be logged in
router.get('/me', authenticate, orgController.getMyOrg);

// Protected — only ORG_ADMIN can update their own org
router.patch(
    '/:id',
    authenticate,
    authorize('ORG_ADMIN'),
    validate(updateOrgSchema),
    orgController.update
);

export default router;