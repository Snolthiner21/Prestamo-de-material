import { Router } from 'express';
import { getAllRegistros, getRegistroByFolio, createSolicitud, updateRegistroStatus } from '../controllers/registro.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { CreateRegistroSchema, UpdateRegistroSchema } from '../models/registro.model.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all registros
router.get('/', getAllRegistros);

// Get registro by folio
router.get('/folio/:folio', getRegistroByFolio);

// Create batch material request (solicitud)
router.post('/solicitud', validate(CreateRegistroSchema), createSolicitud);

// Update registro status
router.put('/:id', validate(UpdateRegistroSchema), updateRegistroStatus);

export default router;
