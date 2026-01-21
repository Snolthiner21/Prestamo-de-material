import { pgTable, serial, varchar, integer, boolean, date, text, pgSchema, timestamp } from 'drizzle-orm/pg-core';

// Define the schema
export const almacenPrefectura = pgSchema('Almacen_Prefectura');

// Materiales Table
export const materiales = almacenPrefectura.table('materiales', {
    id: serial('id').primaryKey(),
    txt_nombre_material: varchar('txt_nombre_material', { length: 150 }).notNull(),
    int_cantidad: integer('int_cantidad').default(0).notNull(),
    txt_observacion: text('txt_observacion'),
    txt_uso: text('txt_uso'),
    txt_especificaciones: text('txt_especificaciones'),
    txt_estatus: varchar('txt_estatus', { length: 20 }).default('disponible'),
    bit_activo: boolean('bit_activo').default(true),
    int_stock: integer('int_stock').default(0),
    bit_alerta: boolean('bit_alerta').default(false),
    int_dias_entrega: integer('int_dias_entrega').default(7),
});

// Usuarios Table
export const usuarios = almacenPrefectura.table('usuarios', {
    id: serial('id').primaryKey(),
    txt_login: varchar('txt_login', { length: 50 }).notNull().unique(),
    txt_tipo_usuario: varchar('txt_tipo_usuario', { length: 20 }).notNull(),
    txt_password: varchar('txt_password', { length: 200 }).notNull(),
    txt_correo: varchar('txt_correo', { length: 100 }),
    txt_nombre: varchar('txt_nombre', { length: 100 }).notNull(),
    txt_matricula: varchar('txt_matricula', { length: 30 }),
    int_semestre: integer('int_semestre'),
    txt_grupo: varchar('txt_grupo', { length: 20 }),
    txt_turno: varchar('txt_turno', { length: 20 }),
    bit_activo: boolean('bit_activo').default(true),
});

// Registro Table
export const registro = almacenPrefectura.table('registro', {
    id: serial('id').primaryKey(),
    int_id_usuario: integer('int_id_usuario').notNull().references(() => usuarios.id),
    int_id_material: integer('int_id_material').notNull().references(() => materiales.id),
    int_unidades: integer('int_unidades').notNull(),
    txt_prestador: varchar('txt_prestador', { length: 100 }),
    dte_fecha_creacion: date('dte_fecha_creacion').default(new Date()),
    dte_fecha_expiracion: date('dte_fecha_expiracion'),
    int_stock: integer('int_stock'),
    txt_folio: varchar('txt_folio', { length: 50 }),
    semestre: integer('semestre'),
    txt_estatus: varchar('txt_estatus', { length: 20 }).default('activo'),
});

// Alertas Table (redefined for new alert system)
export const alertas = almacenPrefectura.table('alertas', {
    id: serial('id').primaryKey(),
    int_id_registro: integer('int_id_registro').references(() => registro.id),
    txt_folio: varchar('txt_folio', { length: 100 }).notNull(),
    dte_fecha_creacion_folio: date('dte_fecha_creacion_folio').notNull(),
    int_dias_entrega: integer('int_dias_entrega').notNull(),
    txt_nombre_alumno: varchar('txt_nombre_alumno', { length: 255 }).notNull(),
    txt_matricula: varchar('txt_matricula', { length: 50 }),
    txt_material: varchar('txt_material', { length: 255 }).notNull(),
    int_cantidad: integer('int_cantidad').notNull(),
    bit_visto: boolean('bit_visto').default(false),
    dte_fecha_alerta: timestamp('dte_fecha_alerta').defaultNow(),
    txt_mensaje: text('txt_mensaje'),
});

// Historicos Table
export const historicos = almacenPrefectura.table('historicos', {
    id: serial('id').primaryKey(),
    int_id_usuario: integer('int_id_usuario').notNull().references(() => usuarios.id),
    int_id_material: integer('int_id_material').notNull().references(() => materiales.id),
    int_id_alerta: integer('int_id_alerta').references(() => alertas.id),
    txt_folio: varchar('txt_folio', { length: 50 }),
});

// Type exports for TypeScript
export type Material = typeof materiales.$inferSelect;
export type NewMaterial = typeof materiales.$inferInsert;

export type Registro = typeof registro.$inferSelect;
export type NewRegistro = typeof registro.$inferInsert;

export type Usuario = typeof usuarios.$inferSelect;
export type NewUsuario = typeof usuarios.$inferInsert;

export type Alerta = typeof alertas.$inferSelect;
export type NewAlerta = typeof alertas.$inferInsert;

export type Historico = typeof historicos.$inferSelect;
export type NewHistorico = typeof historicos.$inferInsert;

