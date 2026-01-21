import { Router } from 'express';
import {
    getAllMaterials,
    getMaterialById,
    createMaterial,
    updateMaterial,
    deleteMaterial,
    getLowStockMaterials,
} from '../controllers/material.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { CreateMaterialSchema, UpdateMaterialSchema } from '../models/material.model.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', getAllMaterials);
router.get('/low-stock', getLowStockMaterials);
router.get('/:id', getMaterialById);
router.post('/', authorize('admin', 'profesor'), validate(CreateMaterialSchema), createMaterial);
router.put('/:id', authorize('admin', 'profesor'), validate(UpdateMaterialSchema), updateMaterial);
router.delete('/:id', authorize('admin'), deleteMaterial);

export default router;

