import { z } from 'zod';

// Usuario Validation Schemas
export const CreateUsuarioSchema = z.object({
    txt_login: z.string().min(3, 'Login must be at least 3 characters').max(50),
    txt_tipo_usuario: z.enum(['admin', 'profesor', 'alumno'], {
        errorMap: () => ({ message: 'User type must be admin, profesor, or alumno' }),
    }),
    txt_password: z.string().min(6, 'Password must be at least 6 characters').max(200),
    txt_correo: z.string().email('Invalid email format').max(100).optional(),
    txt_nombre: z.string().min(1, 'Name is required').max(100),
    txt_matricula: z.string().max(30).optional(),
    int_semestre: z.number().int().min(1).max(12).optional(),
    txt_grupo: z.string().max(20).optional(),
    txt_turno: z.enum(['matutino', 'vespertino']).optional(),
    bit_activo: z.boolean().default(true),
});

export const UpdateUsuarioSchema = CreateUsuarioSchema.partial().omit({ txt_password: true });

export const UpdatePasswordSchema = z.object({
    current_password: z.string().min(1, 'Current password is required'),
    new_password: z.string().min(6, 'New password must be at least 6 characters'),
});

export const LoginSchema = z.object({
    txt_login: z.string().min(1, 'Login is required'),
    txt_password: z.string().min(1, 'Password is required'),
});

export const UsuarioQuerySchema = z.object({
    id: z.number().int().positive().optional(),
    txt_login: z.string().optional(),
    txt_tipo_usuario: z.enum(['admin', 'profesor', 'alumno']).optional(),
    txt_correo: z.string().email().optional(),
    bit_activo: z.boolean().optional(),
});

// Type exports
export type CreateUsuarioInput = z.infer<typeof CreateUsuarioSchema>;
export type UpdateUsuarioInput = z.infer<typeof UpdateUsuarioSchema>;
export type UpdatePasswordInput = z.infer<typeof UpdatePasswordSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type UsuarioQuery = z.infer<typeof UsuarioQuerySchema>;
