import { Request, Response } from 'express';
import { db } from '../db/connection.js';
import { materiales, historicos } from '../db/schema.js';
import { eq, like, and, gte, sql } from 'drizzle-orm';
import { logger } from '../utils/logger.js';
import { CreateMaterialInput, UpdateMaterialInput } from '../models/material.model.js';

export const getAllMaterials = async (req: Request, res: Response) => {
    try {
        const { nombre, estatus, activo, stock_min } = req.query;

        let query = db.select().from(materiales);

        const conditions = [];

        // By default, only show active materials (not deleted)
        if (activo !== undefined) {
            conditions.push(eq(materiales.bit_activo, activo === 'true'));
        } else {
            // Default: only show active materials
            conditions.push(eq(materiales.bit_activo, true));
        }

        if (nombre) {
            conditions.push(like(materiales.txt_nombre_material, `%${nombre}%`));
        }

        if (estatus) {
            conditions.push(eq(materiales.txt_estatus, estatus as string));
        }

        if (stock_min) {
            conditions.push(gte(materiales.int_stock, Number(stock_min)));
        }

        if (conditions.length > 0) {
            query = query.where(and(...conditions)) as any;
        }

        const materials = await query;

        res.json({
            success: true,
            data: materials,
            count: materials.length,
        });
    } catch (error: any) {
        logger.error('Get materials error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching materials',
            error: error.message,
        });
    }
};

export const getMaterialById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const [materialData] = await db
            .select()
            .from(materiales)
            .where(eq(materiales.id, Number(id)))
            .limit(1);

        if (!materialData) {
            return res.status(404).json({
                success: false,
                message: 'Material not found',
            });
        }

        res.json({
            success: true,
            data: materialData,
        });
    } catch (error: any) {
        logger.error('Get material by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching material',
            error: error.message,
        });
    }
};

export const createMaterial = async (req: Request, res: Response) => {
    try {
        const materialData: CreateMaterialInput = req.body;
        const userId = req.user?.userId;

        const [newMaterial] = await db
            .insert(materiales)
            .values(materialData)
            .returning();

        // Log to historicos
        if (userId) {
            await db.insert(historicos).values({
                int_id_usuario: userId,
                int_id_material: newMaterial.id,
                txt_folio: null,
            });
        }

        logger.info(`Material created: ${newMaterial.txt_nombre_material}`);

        res.status(201).json({
            success: true,
            message: 'Material created successfully',
            data: newMaterial,
        });
    } catch (error: any) {
        logger.error('Create material error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating material',
            error: error.message,
        });
    }
};

export const updateMaterial = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const updateData: UpdateMaterialInput = req.body;
        const userId = req.user?.userId;

        const [updatedMaterial] = await db
            .update(materiales)
            .set(updateData)
            .where(eq(materiales.id, Number(id)))
            .returning();

        if (!updatedMaterial) {
            return res.status(404).json({
                success: false,
                message: 'Material not found',
            });
        }

        // Log to historicos
        if (userId) {
            await db.insert(historicos).values({
                int_id_usuario: userId,
                int_id_material: updatedMaterial.id,
                txt_folio: null,
            });
        }

        logger.info(`Material updated: ${updatedMaterial.txt_nombre_material}`);

        res.json({
            success: true,
            message: 'Material updated successfully',
            data: updatedMaterial,
        });
    } catch (error: any) {
        logger.error('Update material error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating material',
            error: error.message,
        });
    }
};

export const deleteMaterial = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;

        // Soft delete - set bit_activo to false
        const [deletedMaterial] = await db
            .update(materiales)
            .set({ bit_activo: false })
            .where(eq(materiales.id, Number(id)))
            .returning();

        if (!deletedMaterial) {
            return res.status(404).json({
                success: false,
                message: 'Material not found',
            });
        }

        // Log to historicos
        if (userId) {
            await db.insert(historicos).values({
                int_id_usuario: userId,
                int_id_material: deletedMaterial.id,
                txt_folio: null,
            });
        }

        logger.info(`Material deleted: ${deletedMaterial.txt_nombre_material}`);

        res.json({
            success: true,
            message: 'Material deleted successfully',
        });
    } catch (error: any) {
        logger.error('Delete material error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting material',
            error: error.message,
        });
    }
};

export const getLowStockMaterials = async (req: Request, res: Response) => {
    try {
        const threshold = Number(req.query.threshold) || 10;

        const lowStockMaterials = await db
            .select()
            .from(materiales)
            .where(and(
                eq(materiales.bit_activo, true),
                sql`${materiales.int_stock} <= ${threshold}`
            ));

        res.json({
            success: true,
            data: lowStockMaterials,
            count: lowStockMaterials.length,
        });
    } catch (error: any) {
        logger.error('Get low stock materials error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching low stock materials',
            error: error.message,
        });
    }
};
