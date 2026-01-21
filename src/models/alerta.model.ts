import { z } from 'zod';

// Alerta Validation Schemas
export const CreateAlertaSchema = z.object({
    int_id_usuario: z.number().int().positive('User ID is required'),
    int_id_material: z.number().int().positive('Material ID is required'),
    dte_fecha_expiracion: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    txt_folio: z.string().max(50).optional(),
});

export const UpdateAlertaSchema = z.object({
    dte_fecha_expiracion: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const AlertaQuerySchema = z.object({
    id: z.number().int().positive().optional(),
    int_id_usuario: z.number().int().positive().optional(),
    int_id_material: z.number().int().positive().optional(),
    txt_folio: z.string().optional(),
});

// Type exports
export type CreateAlertaInput = z.infer<typeof CreateAlertaSchema>;
export type UpdateAlertaInput = z.infer<typeof UpdateAlertaSchema>;
export type AlertaQuery = z.infer<typeof AlertaQuerySchema>;
