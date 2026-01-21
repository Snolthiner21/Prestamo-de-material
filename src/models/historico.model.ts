import { z } from 'zod';

// Historico Validation Schemas
export const CreateHistoricoSchema = z.object({
    int_id_usuario: z.number().int().positive('User ID is required'),
    int_id_material: z.number().int().positive('Material ID is required'),
    int_id_alerta: z.number().int().positive().optional(),
    txt_folio: z.string().max(50).optional(),
});

export const HistoricoQuerySchema = z.object({
    id: z.number().int().positive().optional(),
    int_id_usuario: z.number().int().positive().optional(),
    int_id_material: z.number().int().positive().optional(),
    txt_folio: z.string().optional(),
});

// Type exports
export type CreateHistoricoInput = z.infer<typeof CreateHistoricoSchema>;
export type HistoricoQuery = z.infer<typeof HistoricoQuerySchema>;
