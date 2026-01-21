import { Request, Response } from 'express';
import { db } from '../db/connection.js';
import { usuarios } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { generateToken } from '../utils/generateToken.js';
import { logger } from '../utils/logger.js';
import { CreateUsuarioInput, LoginInput } from '../models/usuario.model.js';

export const register = async (req: Request, res: Response) => {
    try {
        const userData: CreateUsuarioInput = req.body;

        const existingUser = await db
            .select()
            .from(usuarios)
            .where(eq(usuarios.txt_login, userData.txt_login))
            .limit(1);

        if (existingUser.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'User already exists',
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(userData.txt_password, 10);

        // Create user
        const [newUser] = await db
            .insert(usuarios)
            .values({
                ...userData,
                txt_password: hashedPassword,                                                                                                                                                                                                                                                                                                                                                                                                                                                               
            })
            .returning();

        // Generate token
        const token = generateToken({
            userId: newUser.id,
            login: newUser.txt_login,
            tipo_usuario: newUser.txt_tipo_usuario,
        });

        logger.info(`User registered: ${newUser.txt_login}`);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                user: {
                    id: newUser.id,
                    login: newUser.txt_login,
                    nombre: newUser.txt_nombre,
                    tipo_usuario: newUser.txt_tipo_usuario,
                    correo: newUser.txt_correo,
                },
                token,
            },
        });
    } catch (error: any) {
        logger.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Error registering user',
            error: error.message,
        });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { txt_login: userLogin, txt_password: password }: LoginInput = req.body;

        // Find user
        const [user] = await db
            .select()
            .from(usuarios)
            .where(eq(usuarios.txt_login, userLogin))
            .limit(1);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
            });
        }

        // Check if user is active
        if (!user.bit_activo) {
            return res.status(403).json({
                success: false,
                message: 'Account is inactive',
            });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.txt_password);

        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
            });
        }

        // Generate token
        const token = generateToken({
            userId: user.id,
            login: user.txt_login,
            tipo_usuario: user.txt_tipo_usuario,
        });

        logger.info(`User logged in: ${user.txt_login}`);

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    login: user.txt_login,
                    nombre: user.txt_nombre,
                    tipo_usuario: user.txt_tipo_usuario,
                    correo: user.txt_correo,
                },
                token,
            },
        });
    } catch (error: any) {
        logger.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Error logging in',
            error: error.message,
        });
    }
};

export const getProfile = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
            });
        }

        const [user] = await db
            .select()
            .from(usuarios)
            .where(eq(usuarios.id, userId))
            .limit(1);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        res.json({
            success: true,
            data: {
                id: user.id,
                login: user.txt_login,
                nombre: user.txt_nombre,
                tipo_usuario: user.txt_tipo_usuario,
                correo: user.txt_correo,
                matricula: user.txt_matricula,
                semestre: user.int_semestre,
                grupo: user.txt_grupo,
                turno: user.txt_turno,
            },
        });
    } catch (error: any) {
        logger.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching profile',
            error: error.message,
        });
    }
};
