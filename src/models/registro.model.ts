import { z } from 'zod';

// Registro Validation Schemas
export const CreateRegistroSchema = z.object({
    int_id_usuario: z.number().int().positive('User ID is required'),
    txt_folio: z.string().min(1, 'Folio is required').max(50),
    txt_prestador: z.string().max(100).optional(),
    semestre: z.number().int().min(1).max(8).optional(),
    dte_fecha_creacion: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
    dte_fecha_expiracion: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
    materiales: z.array(z.object({
        int_id_material: z.number().int().positive(),
        int_cantidad: z.number().int().positive()
    })).min(1, 'At least one material is required')
});

export const UpdateRegistroSchema = z.object({
    dte_fecha_expiracion: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    txt_prestador: z.string().max(100).optional(),
    semestre: z.number().int().min(1).max(8).optional(),
});

export const RegistroQuerySchema = z.object({
    id: z.number().int().positive().optional(),
    int_id_usuario: z.number().int().positive().optional(),
    int_id_material: z.number().int().positive().optional(),
    txt_folio: z.string().optional(),
    txt_prestador: z.string().optional(),
    semestre: z.number().int().optional(),
});

// Type exports
export type CreateRegistroInput = z.infer<typeof CreateRegistroSchema>;
export type UpdateRegistroInput = z.infer<typeof UpdateRegistroSchema>;
export type RegistroQuery = z.infer<typeof RegistroQuerySchema>;
