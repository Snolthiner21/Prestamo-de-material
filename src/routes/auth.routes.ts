import { Router } from 'express';
import { register, login, getProfile } from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { CreateUsuarioSchema, LoginSchema } from '../models/usuario.model.js';

const router = Router();

router.post('/register', validate(CreateUsuarioSchema), register);
router.post('/login', validate(LoginSchema), login);
router.get('/profile', authenticate, getProfile);

export default router;
