import { useEffect, useState } from 'react';
import { Plus, Search, Filter, Package2, Edit, Trash2, AlertCircle, X, Loader2 } from 'lucide-react';
import api from '../services/api';
import { Material, ApiResponse } from '../types';

interface MaterialForm {
    txt_nombre_material: string;
    int_cantidad: number;
    txt_observacion?: string;
    txt_uso?: string;
    txt_especificaciones?: string;
    txt_estatus: 'disponible' | 'prestado' | 'mantenimiento' | 'baja';
    int_stock: number;
    bit_alerta?: boolean;
    int_dias_entrega?: number;
}

export default function Materials() {
    const [materials, setMaterials] = useState<Material[]>([]);
    const [filteredMaterials, setFilteredMaterials] = useState<Material[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
    const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [materialToDelete, setMaterialToDelete] = useState<Material | null>(null);

    const [formData, setFormData] = useState<MaterialForm>({
        txt_nombre_material: '',
        int_cantidad: 0,
        txt_observacion: '',
        txt_uso: '',
        txt_especificaciones: '',
        txt_estatus: 'disponible',
        int_stock: 0,
        bit_alerta: false,
        int_dias_entrega: 7,
    });

    useEffect(() => {
        fetchMaterials();
    }, []);

    useEffect(() => {
        filterMaterials();
    }, [materials, searchTerm, statusFilter]);

    const fetchMaterials = async () => {
        try {
            const response = await api.get<ApiResponse<any[]>>('/materials');
            if (response.data.success && response.data.data) {
                setMaterials(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching materials:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterMaterials = () => {
        let filtered = materials;

        if (searchTerm) {
            filtered = filtered.filter((material) =>
                material.txt_nombre_material?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (statusFilter !== 'all') {
            filtered = filtered.filter((material) => material.txt_estatus === statusFilter);
        }

        setFilteredMaterials(filtered);
    };

    const openAddModal = () => {
        setModalMode('add');
        setFormData({
            txt_nombre_material: '',
            int_cantidad: 0,
            txt_observacion: '',
            txt_uso: '',
            txt_especificaciones: '',
            txt_estatus: 'disponible',
            int_stock: 0,
            bit_alerta: false,
            int_dias_entrega: 7,
        });
        setShowModal(true);
        setError('');
    };

    const openEditModal = (material: Material) => {
        setModalMode('edit');
        setSelectedMaterial(material);
        setFormData({
            txt_nombre_material: material.txt_nombre_material || '',
            int_cantidad: material.int_cantidad || 0,
            txt_observacion: material.txt_observacion || '',
            txt_uso: material.txt_uso || '',
            txt_especificaciones: material.txt_especificaciones || '',
            txt_estatus: (material.txt_estatus as any) || 'disponible',
            int_stock: material.int_stock || 0,
            bit_alerta: material.bit_alerta || false,
            int_dias_entrega: material.int_dias_entrega || 7,
        });
        setShowModal(true);
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            if (modalMode === 'add') {
                const response = await api.post<ApiResponse<any>>('/materials', formData);
                if (response.data.success) {
                    setSuccess('Material agregado exitosamente');
                    setShowModal(false);
                    fetchMaterials();
                }
            } else {
                const response = await api.put<ApiResponse<any>>(`/materials/${selectedMaterial?.id}`, formData);
                if (response.data.success) {
                    setSuccess('Material actualizado exitosamente');
                    setShowModal(false);
                    fetchMaterials();
                }
            }
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || `Error al ${modalMode === 'add' ? 'agregar' : 'actualizar'} material`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!materialToDelete) return;

        setSubmitting(true);
        setError('');

        try {
            const response = await api.delete<ApiResponse<any>>(`/materials/${materialToDelete.id}`);
            if (response.data.success) {
                setSuccess('Material ocultado exitosamente');
                setShowDeleteConfirm(false);
                setMaterialToDelete(null);
                fetchMaterials();
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al ocultar material');
            setTimeout(() => setError(''), 3000);
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusColor = (estatus: string) => {
        switch (estatus) {
            case 'disponible':
                return 'bg-green-500/20 text-green-400 border-green-500/50';
            case 'prestado':
                return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
            case 'mantenimiento':
                return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
            case 'baja':
                return 'bg-red-500/20 text-red-400 border-red-500/50';
            default:
                return 'bg-slate-500/20 text-slate-400 border-slate-500/50';
        }
    };

    const getStockStatus = (stock: number) => {
        if (stock === 0) return { color: 'text-red-500', label: 'Sin stock' };
        if (stock <= 10) return { color: 'text-yellow-500', label: 'Stock bajo' };
        return { color: 'text-green-500', label: 'Stock normal' };
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Success/Error Messages */}
            {success && (
                <div className="p-4 bg-emerald-900/30 border border-emerald-700 rounded-lg text-emerald-200">
                    {success}
                </div>
            )}
            {error && (
                <div className="p-4 bg-red-900/30 border border-red-700 rounded-lg text-red-200">
                    {error}
                </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Materiales</h1>
                    <p className="text-slate-400 mt-1">Monitoreo y gestión de inventario</p>
                </div>
                <button
                    onClick={openAddModal}
                    className="btn btn-primary flex items-center gap-2"
                >
                    <Plus className="h-5 w-5" />
                    Agregar Material
                </button>
            </div>

            {/* Filters */}
            <div className="card p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Buscar por nombre..."
                            className="input pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <select
                            className="input pl-10"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">Todos los estados</option>
                            <option value="disponible">Disponible</option>
                            <option value="prestado">Prestado</option>
                            <option value="mantenimiento">Mantenimiento</option>
                            <option value="baja">Baja</option>
                        </select>
                    </div>
                </div>

                <div className="mt-4 flex items-center gap-4 text-sm">
                    <span className="text-slate-400">
                        Mostrando <span className="text-white font-medium">{filteredMaterials.length}</span> de{' '}
                        <span className="text-white font-medium">{materials.length}</span> materiales
                    </span>
                </div>
            </div>

            {/* Materials Grid */}
            <div className="max-h-[600px] overflow-y-auto pr-2">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredMaterials.map((material) => {
                        const stockStatus = getStockStatus(material.int_stock || 0);
                        return (
                            <div key={material.id} className="card p-6 hover:shadow-xl transition-all group">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="h-12 w-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                                        <Package2 className="h-6 w-6 text-emerald-400" />
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => openEditModal(material)}
                                            className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-emerald-400 transition-colors"
                                            title="Editar"
                                        >
                                            <Edit className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={() => {
                                                setMaterialToDelete(material);
                                                setShowDeleteConfirm(true);
                                            }}
                                            className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                                            title="Eliminar"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                <h3 className="text-lg font-bold text-white mb-2 truncate">{material.txt_nombre_material}</h3>

                                {material.txt_observacion && (
                                    <p className="text-slate-400 text-sm mb-4 line-clamp-2">{material.txt_observacion}</p>
                                )}

                                <div className="space-y-3 mb-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-slate-400 text-sm">Stock</span>
                                        <span className={`font-bold ${stockStatus.color}`}>{material.int_stock || 0}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-slate-400 text-sm">Cantidad</span>
                                        <span className="text-white font-medium">{material.int_cantidad || 0}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(material.txt_estatus || 'disponible')}`}>
                                        {material.txt_estatus || 'disponible'}
                                    </span>
                                    {(material.int_stock || 0) <= 10 && (material.int_stock || 0) > 0 && (
                                        <span className="flex items-center gap-1 text-yellow-500 text-xs">
                                            <AlertCircle className="h-3 w-3" />
                                            Stock bajo
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {filteredMaterials.length === 0 && (
                <div className="card p-12 text-center">
                    <Package2 className="h-16 w-16 text-slate-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">No se encontraron materiales</h3>
                    <p className="text-slate-400">Intenta ajustar los filtros de búsqueda</p>
                </div>
            )}

            {/* Add/Edit Material Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-white">
                                {modalMode === 'add' ? 'Agregar Nuevo Material' : 'Editar Material'}
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-slate-400 hover:text-white transition-colors"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        {error && (
                            <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-200 text-sm">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="label">Nombre del Material *</label>
                                <input
                                    type="text"
                                    required
                                    className="input"
                                    value={formData.txt_nombre_material}
                                    onChange={(e) => setFormData({ ...formData, txt_nombre_material: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Cantidad *</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        className="input"
                                        value={formData.int_cantidad}
                                        onChange={(e) => setFormData({ ...formData, int_cantidad: parseInt(e.target.value) || 0 })}
                                    />
                                </div>

                                <div>
                                    <label className="label">Stock *</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        className="input"
                                        value={formData.int_stock}
                                        onChange={(e) => setFormData({ ...formData, int_stock: parseInt(e.target.value) || 0 })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="label">Estado *</label>
                                <select
                                    className="input"
                                    value={formData.txt_estatus}
                                    onChange={(e) => setFormData({ ...formData, txt_estatus: e.target.value as any })}
                                >
                                    <option value="disponible">Disponible</option>
                                    <option value="prestado">Prestado</option>
                                    <option value="mantenimiento">Mantenimiento</option>
                                    <option value="baja">Baja</option>
                                </select>
                            </div>

                            <div>
                                <label className="label">Observación</label>
                                <textarea
                                    className="input"
                                    rows={3}
                                    value={formData.txt_observacion}
                                    onChange={(e) => setFormData({ ...formData, txt_observacion: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="label">Uso</label>
                                <input
                                    type="text"
                                    className="input"
                                    value={formData.txt_uso}
                                    onChange={(e) => setFormData({ ...formData, txt_uso: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="label">Especificaciones</label>
                                <textarea
                                    className="input"
                                    rows={2}
                                    value={formData.txt_especificaciones}
                                    onChange={(e) => setFormData({ ...formData, txt_especificaciones: e.target.value })}
                                />
                            </div>

                            {/* Alerta de vencimiento */}
                            <div className="space-y-4 pt-4 border-t border-slate-700">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.bit_alerta || false}
                                            onChange={(e) => setFormData({ ...formData, bit_alerta: e.target.checked })}
                                            className="w-4 h-4 text-emerald-600 bg-slate-700 border-slate-600 rounded focus:ring-emerald-500 focus:ring-2"
                                        />
                                        <span className="text-sm font-medium text-slate-300">
                                            Requiere alerta de vencimiento
                                        </span>
                                    </label>
                                    <p className="text-xs text-slate-400 ml-6">
                                        Si está activado, se generarán alertas cuando los préstamos de este material expiren
                                    </p>
                                </div>

                                {formData.bit_alerta && (
                                    <div>
                                        <label className="label">Días de entrega permitidos *</label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="365"
                                            required
                                            className="input"
                                            value={formData.int_dias_entrega || 7}
                                            onChange={(e) => setFormData({ ...formData, int_dias_entrega: parseInt(e.target.value) || 7 })}
                                        />
                                        <p className="text-xs text-slate-400 mt-1">
                                            Número de días que el alumno tiene para devolver el material
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 btn btn-secondary"
                                    disabled={submitting}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 btn btn-primary flex items-center justify-center gap-2"
                                    disabled={submitting}
                                >
                                    {submitting ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            {modalMode === 'add' ? 'Agregando...' : 'Actualizando...'}
                                        </>
                                    ) : (
                                        <>
                                            {modalMode === 'add' ? <Plus className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
                                            {modalMode === 'add' ? 'Agregar Material' : 'Actualizar Material'}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && materialToDelete && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 max-w-md w-full shadow-2xl">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="h-12 w-12 bg-yellow-500/20 rounded-full flex items-center justify-center">
                                <Trash2 className="h-6 w-6 text-yellow-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">Ocultar Material</h3>
                                <p className="text-slate-400 text-sm">El material se ocultará de la lista</p>
                            </div>
                        </div>

                        <p className="text-slate-300 mb-6">
                            ¿Estás seguro de que deseas ocultar <span className="font-bold text-white">{materialToDelete.txt_nombre_material}</span>?
                            <br />
                            <span className="text-sm text-slate-400 mt-2 block">
                                El material no se eliminará permanentemente, solo se ocultará de la lista.
                            </span>
                        </p>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowDeleteConfirm(false);
                                    setMaterialToDelete(null);
                                }}
                                className="flex-1 btn btn-secondary"
                                disabled={submitting}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleDelete}
                                className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Ocultando...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 className="h-4 w-4" />
                                        Ocultar
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
