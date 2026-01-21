import { Request, Response } from 'express';
import { db } from '../db/connection.js';
import { alertas, registro, materiales } from '../db/schema.js';
import { eq, and, lt, sql } from 'drizzle-orm';
import { logger } from '../utils/logger.js';
import { sendAlertEmail } from '../services/email.service.js';

export const getAllAlertas = async (req: Request, res: Response) => {
    try {
        const { visto } = req.query;

        let query = db.select().from(alertas);

        if (visto !== undefined) {
            const vistoBoolean = visto === 'true';
            query = query.where(eq(alertas.bit_visto, vistoBoolean)) as any;
        }

        const allAlertas = await query;

        res.json({
            success: true,
            data: allAlertas,
        });
    } catch (error: any) {
        logger.error('Get all alertas error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching alertas',
            error: error.message,
        });
    }
};

export const markAlertaAsRead = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        await db.update(alertas).set({ bit_visto: true }).where(eq(alertas.id, Number(id)));

        res.json({
            success: true,
            message: 'Alerta marked as read',
        });
    } catch (error: any) {
        logger.error('Mark alerta as read error:', error);
        res.status(500).json({
            success: false,
            message: 'Error marking alerta as read',
            error: error.message,
        });
    }
};

export const checkExpiredFolios = async (req: Request, res: Response) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        // Find all active registros with expiration date in the past
        const expiredRegistros = await db
            .select({
                id: registro.id,
                txt_folio: registro.txt_folio,
                dte_fecha_creacion: registro.dte_fecha_creacion,
                dte_fecha_expiracion: registro.dte_fecha_expiracion,
                int_unidades: registro.int_unidades,
                txt_prestador: registro.txt_prestador,
                int_id_material: registro.int_id_material,
                material_nombre: materiales.txt_nombre_material,
                int_dias_entrega: materiales.int_dias_entrega,
            })
            .from(registro)
            .leftJoin(materiales, eq(registro.int_id_material, materiales.id))
            .where(
                and(
                    eq(registro.txt_estatus, 'activo'),
                    lt(registro.dte_fecha_expiracion, today),
                    eq(materiales.bit_alerta, true)
                )
            );

        const newAlertas = [];
        const emailsSent = [];

        for (const reg of expiredRegistros) {
            // Check if alert already exists for this registro
            const existingAlert = await db
                .select()
                .from(alertas)
                .where(eq(alertas.int_id_registro, reg.id))
                .limit(1);

            if (existingAlert.length === 0) {
                // Calculate days overdue
                const expirationDate = new Date(reg.dte_fecha_expiracion || '');
                const todayDate = new Date(today);
                const diasVencido = Math.floor(
                    (todayDate.getTime() - expirationDate.getTime()) / (1000 * 60 * 60 * 24)
                );

                // Create alert
                const [newAlert] = await db
                    .insert(alertas)
                    .values({
                        int_id_registro: reg.id,
                        txt_folio: reg.txt_folio || '',
                        dte_fecha_creacion_folio: reg.dte_fecha_creacion || today,
                        int_dias_entrega: reg.int_dias_entrega || 7,
                        txt_nombre_alumno: reg.txt_prestador || 'Desconocido',
                        txt_material: reg.material_nombre || 'Material desconocido',
                        int_cantidad: reg.int_unidades,
                        bit_visto: false,
                        txt_mensaje: `Material vencido hace ${diasVencido} días`,
                    })
                    .returning();

                newAlertas.push(newAlert);

                // Send email notification
                try {
                    const adminEmail = process.env.ADMIN_EMAIL;
                    if (adminEmail) {
                        await sendAlertEmail(adminEmail, {
                            folio: reg.txt_folio || '',
                            nombreAlumno: reg.txt_prestador || 'Desconocido',
                            material: reg.material_nombre || 'Material desconocido',
                            cantidad: reg.int_unidades,
                            fechaCreacion: reg.dte_fecha_creacion || today,
                            fechaExpiracion: reg.dte_fecha_expiracion || today,
                            diasVencido,
                        });
                        emailsSent.push(reg.txt_folio);
                        logger.info(`Email sent for expired folio: ${reg.txt_folio}`);
                    }
                } catch (emailError) {
                    logger.error(`Failed to send email for folio ${reg.txt_folio}:`, emailError);
                }
            }
        }

        res.json({
            success: true,
            message: `Checked for expired folios. Created ${newAlertas.length} new alerts.`,
            data: {
                alertsCreated: newAlertas.length,
                emailsSent: emailsSent.length,
                folios: emailsSent,
            },
        });
    } catch (error: any) {
        logger.error('Check expired folios error:', error);
        res.status(500).json({
            success: false,
            message: 'Error checking expired folios',
            error: error.message,
        });
    }
};

export const getUnreadCount = async (req: Request, res: Response) => {
    try {
        const [result] = await db
            .select({ count: sql<number>`count(*)` })
            .from(alertas)
            .where(eq(alertas.bit_visto, false));

        res.json({
            success: true,
            data: { count: Number(result.count) || 0 },
        });
    } catch (error: any) {
        logger.error('Get unread count error:', error);
        res.status(500).json({
            success: false,
            message: 'Error getting unread count',
            error: error.message,
        });
    }
};
