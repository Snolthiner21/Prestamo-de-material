// Material types
export interface Material {
    id: number;
    cantidad: number;
    nombre_material: string;
    observacion?: string;
    uso?: string;
    especificaciones?: string;
    estatus: 'disponible' | 'prestado' | 'mantenimiento' | 'baja';
    activo: boolean;
    materiales?: string;
    stock: number;
    bit_alerta?: boolean;
    int_dias_entrega?: number;
    created_at: string;
    updated_at: string;
}

// Registro types
export interface Registro {
    id: number;
    int_id_usuario: number;
    int_id_material: number;
    int_unidades: number;
    txt_prestador?: string | null;
    dte_fecha_creacion?: string | null;
    dte_fecha_expiracion?: string | null;
    int_stock?: number | null;
    txt_folio?: string | null;
    semestre?: number | null;
    txt_estatus?: 'activo' | 'devuelto' | 'vencido' | 'devuelto_retraso' | null;
    material_nombre?: string | null;
}

// User types
export interface User {
    id: number;
    login: string;
    nombre: string;
    tipo_usuario: 'admin' | 'profesor' | 'alumno';
    correo?: string;
    matricula?: string;
    semestre?: number;
    grupo?: string;
    turno?: string;
}

// Alias for compatibility
export type Usuario = User;

// Alerta types
export interface Alerta {
    id: number;
    int_id_registro?: number;
    txt_folio: string;
    dte_fecha_creacion_folio: string;
    int_dias_entrega: number;
    txt_nombre_alumno: string;
    txt_matricula?: string;
    txt_material: string;
    int_cantidad: number;
    bit_visto: boolean;
    dte_fecha_alerta: string;
    txt_mensaje?: string;
}

// Historico types
export interface Historico {
    id: number;
    id_usuario: number;
    accion: string;
    detalles?: string;
    folio?: string;
    created_at: string;
}

// API Response types
export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data?: T;
    error?: string;
    errors?: Array<{ field: string; message: string }>;
}

// Auth types
export interface LoginCredentials {
    login: string;
    password: string;
}

export interface AuthResponse {
    user: User;
    token: string;
}

// Dashboard stats
export interface DashboardStats {
    totalMaterials: number;
    activeRegistros: number;
    lowStockMaterials: number;
    unreadAlerts: number;
}
