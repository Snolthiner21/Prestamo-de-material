import { z } from 'zod';

// Material Validation Schemas
export const CreateMaterialSchema = z.object({
    txt_nombre_material: z.string().min(1, 'Material name is required').max(150),
    int_cantidad: z.number().int().nonnegative('Cantidad cannot be negative').default(0),
    txt_observacion: z.string().optional(),
    txt_uso: z.string().optional(),
    txt_especificaciones: z.string().optional(),
    txt_estatus: z.enum(['disponible', 'prestado', 'mantenimiento', 'baja']).default('disponible'),
    bit_activo: z.boolean().default(true),
    int_stock: z.number().int().nonnegative('Stock cannot be negative').default(0),
});

export const UpdateMaterialSchema = CreateMaterialSchema.partial();

export const MaterialQuerySchema = z.object({
    id: z.number().int().positive().optional(),
    txt_nombre_material: z.string().optional(),
    txt_estatus: z.enum(['disponible', 'prestado', 'mantenimiento', 'baja']).optional(),
    bit_activo: z.boolean().optional(),
    int_stock_min: z.number().int().optional(),
});

// Type exports
export type CreateMaterialInput = z.infer<typeof CreateMaterialSchema>;
export type UpdateMaterialInput = z.infer<typeof UpdateMaterialSchema>;
export type MaterialQuery = z.infer<typeof MaterialQuerySchema>;
