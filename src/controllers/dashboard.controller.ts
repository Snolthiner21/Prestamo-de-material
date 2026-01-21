import { Request, Response } from 'express';
import { db } from '../db/connection.js';
import { materiales, registro, alertas, historicos } from '../db/schema.js';
import { eq, sql, desc } from 'drizzle-orm';
import { logger } from '../utils/logger.js';

export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        // Total materials
        const totalMaterials = await db
            .select({ count: sql<number>`count(*)` })
            .from(materiales)
            .where(eq(materiales.bit_activo, true));

        // Active registros (all registros - simplified since no status field)
        const activeRegistros = await db
            .select({ count: sql<number>`count(*)` })
            .from(registro);

        // Low stock materials (stock <= 10)
        const lowStockMaterials = await db
            .select({ count: sql<number>`count(*)` })
            .from(materiales)
            .where(sql`${materiales.int_stock} <= 10 AND ${materiales.bit_activo} = true`);

        // Unread alerts (alerts not viewed)
        const unreadAlertsResult = await db
            .select({ count: sql<number>`count(*)` })
            .from(alertas)
            .where(eq(alertas.bit_visto, false));

        res.json({
            success: true,
            data: {
                totalMaterials: totalMaterials[0]?.count || 0,
                activeRegistros: activeRegistros[0]?.count || 0,
                lowStockMaterials: lowStockMaterials[0]?.count || 0,
                unreadAlerts: unreadAlertsResult[0]?.count || 0,
            },
        });
    } catch (error: any) {
        logger.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard stats',
            error: error.message,
        });
    }
};

export const getRecentActivity = async (req: Request, res: Response) => {
    try {
        const limit = Number(req.query.limit) || 10;

        // Get recent historicos with user and material information
        const recentHistory = await db
            .select({
                id: historicos.id,
                int_id_usuario: historicos.int_id_usuario,
                int_id_material: historicos.int_id_material,
                txt_folio: historicos.txt_folio,
                usuario_nombre: sql<string>`u.txt_nombre`,
                material_nombre: sql<string>`m.txt_nombre_material`,
            })
            .from(historicos)
            .leftJoin(sql`"Almacen_Prefectura".usuarios u`, sql`u.id = ${historicos.int_id_usuario}`)
            .leftJoin(sql`"Almacen_Prefectura".materiales m`, sql`m.id = ${historicos.int_id_material}`)
            .orderBy(desc(historicos.id))
            .limit(limit);

        // Transform data for frontend
        const activities = recentHistory.map((item) => ({
            id: item.id,
            id_usuario: item.int_id_usuario,
            accion: `Material devuelto`,
            detalles: `${item.usuario_nombre || 'Usuario'} devolvió ${item.material_nombre || 'material'}`,
            folio: item.txt_folio || undefined,
            created_at: new Date().toISOString(), // Since we don't have timestamp in historicos
        }));

        res.json({
            success: true,
            data: activities,
        });
    } catch (error: any) {
        logger.error('Get recent activity error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching recent activity',
            error: error.message,
        });
    }
};
