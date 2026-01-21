import { Request, Response } from 'express';
import { db } from '../db/connection.js';
import { registro, materiales, historicos } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { logger } from '../utils/logger.js';
import { CreateRegistroInput } from '../models/registro.model.js';

// Helper function to generate folio
const generarFolio = (): string => {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    const horas = String(fecha.getHours()).padStart(2, '0');
    const minutos = String(fecha.getMinutes()).padStart(2, '0');
    const segundos = String(fecha.getSeconds()).padStart(2, '0');
    const aleatorio = Math.floor(1000 + Math.random() * 9000);

    return `SM-${año}${mes}${dia}-${horas}${minutos}${segundos}-${aleatorio}`;
};

// Helper function to calculate expiration date (7 days from now)
const obtenerFechaExpiracion = (): string => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + 7);
    return fecha.toISOString().split('T')[0];
};

export const getAllRegistros = async (req: Request, res: Response) => {
    try {
        const { prestador, folio, sortBy } = req.query;

        // Get registros with material names using JOIN
        const registrosWithMaterials = await db
            .select({
                id: registro.id,
                int_id_usuario: registro.int_id_usuario,
                int_id_material: registro.int_id_material,
                int_unidades: registro.int_unidades,
                txt_prestador: registro.txt_prestador,
                dte_fecha_creacion: registro.dte_fecha_creacion,
                dte_fecha_expiracion: registro.dte_fecha_expiracion,
                int_stock: registro.int_stock,
                txt_folio: registro.txt_folio,
                semestre: registro.semestre,
                txt_estatus: registro.txt_estatus,
                material_nombre: materiales.txt_nombre_material,
            })
            .from(registro)
            .leftJoin(materiales, eq(registro.int_id_material, materiales.id));

        // Apply filters
        let filteredRegistros = registrosWithMaterials;

        if (prestador) {
            filteredRegistros = filteredRegistros.filter(r =>
                r.txt_prestador?.toLowerCase().includes((prestador as string).toLowerCase())
            );
        }

        if (folio) {
            filteredRegistros = filteredRegistros.filter(r =>
                r.txt_folio?.toLowerCase().includes((folio as string).toLowerCase())
            );
        }

        // Apply sorting
        if (sortBy === 'newest') {
            filteredRegistros.sort((a, b) => b.id - a.id);
        } else if (sortBy === 'oldest') {
            filteredRegistros.sort((a, b) => a.id - b.id);
        } else {
            // Default: newest first
            filteredRegistros.sort((a, b) => b.id - a.id);
        }


        res.json({
            success: true,
            data: filteredRegistros,
            count: filteredRegistros.length,
        });
    } catch (error: any) {
        logger.error('Get all registros error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching registros',
            error: error.message,
        });
    }
};

export const getRegistroByFolio = async (req: Request, res: Response) => {
    try {
        const { folio } = req.params;

        const [registroData] = await db
            .select()
            .from(registro)
            .where(eq(registro.txt_folio, folio))
            .limit(1);

        if (!registroData) {
            return res.status(404).json({
                success: false,
                message: 'Registro not found',
            });
        }

        // Get material info
        const [materialData] = await db
            .select()
            .from(materiales)
            .where(eq(materiales.id, registroData.int_id_material))
            .limit(1);

        res.json({
            success: true,
            data: {
                ...registroData,
                material: materialData,
            },
        });
    } catch (error: any) {
        logger.error('Get registro by folio error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching registro',
            error: error.message,
        });
    }
};

/**
 * Create batch material request (solicitud)
 * This endpoint handles the creation of multiple material requests in a single transaction
 */
export const createSolicitud = async (req: Request, res: Response) => {
    try {
        const requestData: CreateRegistroInput = req.body;
        const { int_id_usuario, txt_folio, semestre, materiales: materialesSolicitud } = requestData;

        logger.info(`Creating solicitud for user ${int_id_usuario}, folio: ${txt_folio}`);

        // Get creation date from request or use current date
        const fechaCreacion = requestData.dte_fecha_creacion || new Date().toISOString().split('T')[0];

        // Use transaction for atomicity
        const result = await db.transaction(async (tx) => {
            const registrosCreados = [];
            const historicosCreados = [];

            for (const material of materialesSolicitud) {
                const { int_id_material, int_cantidad } = material;

                // 1. Verify material exists and has sufficient stock
                const [materialData] = await tx
                    .select()
                    .from(materiales)
                    .where(eq(materiales.id, int_id_material))
                    .limit(1);

                if (!materialData) {
                    throw new Error(`Material with ID ${int_id_material} not found`);
                }

                const stockActual = materialData.int_stock || 0;

                if (stockActual < int_cantidad) {
                    throw new Error(
                        `Insufficient stock for ${materialData.txt_nombre_material}. ` +
                        `Available: ${stockActual}, Requested: ${int_cantidad}`
                    );
                }

                // 2. Calculate expiration date based on material's delivery days
                const diasEntrega = materialData.int_dias_entrega || 7; // Default 7 days if not set
                const fechaExpiracion = new Date(fechaCreacion);
                fechaExpiracion.setDate(fechaExpiracion.getDate() + diasEntrega);
                const fechaExpiracionStr = fechaExpiracion.toISOString().split('T')[0];

                // 3. Calculate new stock
                const nuevoStock = stockActual - int_cantidad;

                // 4. Update material stock
                await tx
                    .update(materiales)
                    .set({ int_stock: nuevoStock })
                    .where(eq(materiales.id, int_id_material));

                // 5. Create registro entry
                const [nuevoRegistro] = await tx
                    .insert(registro)
                    .values({
                        int_id_usuario,
                        int_id_material,
                        int_unidades: int_cantidad,
                        txt_folio,
                        txt_prestador: requestData.txt_prestador || null,
                        semestre: semestre || null,
                        dte_fecha_creacion: fechaCreacion,
                        dte_fecha_expiracion: fechaExpiracionStr,
                        int_stock: nuevoStock,
                    })
                    .returning();

                registrosCreados.push(nuevoRegistro);

                // 5. Create historico entry
                const [nuevoHistorico] = await tx
                    .insert(historicos)
                    .values({
                        int_id_usuario,
                        int_id_material,
                        txt_folio,
                    })
                    .returning();

                historicosCreados.push(nuevoHistorico);

                logger.info(`Material ${int_id_material} processed: stock ${stockActual} → ${nuevoStock}`);
            }

            return { registrosCreados, historicosCreados };
        });

        logger.info(`Solicitud created successfully: ${txt_folio}`);

        res.status(201).json({
            success: true,
            message: 'Solicitud registered successfully',
            data: {
                folio: txt_folio,
                semestre,
                fechaCreacion,
                registrosCreados: result.registrosCreados.length,
                historicosCreados: result.historicosCreados.length,
                detalles: result.registrosCreados.map(r => ({
                    id: r.id,
                    materialId: r.int_id_material,
                    unidades: r.int_unidades,
                    fechaExpiracion: r.dte_fecha_expiracion,
                    semestre: r.semestre,
                    stock: r.int_stock,
                })),
            },
        });
    } catch (error: any) {
        logger.error('Create solicitud error:', error);

        const mensajeError = error instanceof Error ? error.message : 'Unknown error';

        res.status(500).json({
            success: false,
            message: 'Error processing solicitud',
            error: mensajeError,
        });
    }
};

export const updateRegistroStatus = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated',
            });
        }

        const [registroData] = await db
            .select()
            .from(registro)
            .where(eq(registro.id, Number(id)))
            .limit(1);

        if (!registroData) {
            return res.status(404).json({
                success: false,
                message: 'Registro not found',
            });
        }

        // Check if already returned
        if (registroData.txt_estatus === 'devuelto') {
            return res.status(400).json({
                success: false,
                message: 'This registro has already been returned',
            });
        }

        // Get material info
        const [materialData] = await db
            .select()
            .from(materiales)
            .where(eq(materiales.id, registroData.int_id_material))
            .limit(1);

        if (!materialData) {
            return res.status(404).json({
                success: false,
                message: 'Material not found',
            });
        }

        // Check if return is late
        const currentDate = new Date();
        const expirationDate = new Date(registroData.dte_fecha_expiracion || '');
        const isLate = currentDate > expirationDate;
        const newStatus = isLate ? 'devuelto_retraso' : 'devuelto';

        // Update material stock (return the units)
        const newStock = (materialData.int_stock || 0) + registroData.int_unidades;
        await db
            .update(materiales)
            .set({ int_stock: newStock })
            .where(eq(materiales.id, registroData.int_id_material));

        // Update registro status
        await db
            .update(registro)
            .set({ txt_estatus: newStatus })
            .where(eq(registro.id, Number(id)));

        // Log to historicos
        await db.insert(historicos).values({
            int_id_usuario: userId,
            int_id_material: registroData.int_id_material,
            txt_folio: registroData.txt_folio || undefined,
        });

        logger.info(
            `Registro ${id} marked as ${newStatus}. Material ${registroData.int_id_material} stock updated: ${materialData.int_stock} → ${newStock}`
        );

        res.json({
            success: true,
            message: isLate
                ? 'Material returned successfully (late return detected)'
                : 'Material returned successfully',
            data: {
                id: Number(id),
                status: newStatus,
                isLate,
                newStock,
            },
        });
    } catch (error: any) {
        logger.error('Update registro status error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating registro status',
            error: error.message,
        });
    }
};
