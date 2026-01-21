import { useEffect, useState } from 'react';
import { Search, FileText, Calendar, User, RefreshCw, Loader2, ArrowUpDown, Package2 } from 'lucide-react';
import api from '../services/api';
import { Registro, ApiResponse } from '../types';

export default function Registros() {
    const [registros, setRegistros] = useState<Registro[]>([]);
    const [filteredRegistros, setFilteredRegistros] = useState<Registro[]>([]);
    const [loading, setLoading] = useState(true);
    const [folioSearch, setFolioSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [selectedRegistro, setSelectedRegistro] = useState<Registro | null>(null);

    useEffect(() => {
        fetchRegistros();
    }, [sortBy]);

    useEffect(() => {
        filterRegistros();
    }, [registros, folioSearch, statusFilter]);

    const fetchRegistros = async () => {
        try {
            const response = await api.get<ApiResponse<Registro[]>>(`/registros?sortBy=${sortBy}`);
            if (response.data.success && response.data.data) {
                setRegistros(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching registros:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateStatus = (registro: Registro): 'activo' | 'vencido' | 'devuelto' | 'devuelto_retraso' => {
        // If status is explicitly set in database, use it
        if (registro.txt_estatus) {
            return registro.txt_estatus as 'activo' | 'vencido' | 'devuelto' | 'devuelto_retraso';
        }

        // Otherwise calculate based on expiration date
        if (!registro.dte_fecha_expiracion) return 'activo';
        const expirationDate = new Date(registro.dte_fecha_expiracion);
        const today = new Date();
        return expirationDate < today ? 'vencido' : 'activo';
    };

    const filterRegistros = () => {
        let filtered = registros;

        // Folio search
        if (folioSearch) {
            filtered = filtered.filter((registro) =>
                (registro.txt_folio?.toLowerCase() || '').includes(folioSearch.toLowerCase()) ||
                (registro.txt_prestador?.toLowerCase() || '').includes(folioSearch.toLowerCase())
            );
        }

        // Status filter based on calculated status
        if (statusFilter !== 'all') {
            filtered = filtered.filter((registro) => {
                const status = calculateStatus(registro);
                return status === statusFilter;
            });
        }

        setFilteredRegistros(filtered);
    };

    const handleUpdateStatus = async (registroId: number) => {
        setUpdatingId(registroId);
        setError('');

        try {
            // Send empty body - backend will handle setting status to 'devuelto'
            const response = await api.put<ApiResponse<any>>(`/registros/${registroId}`, {});

            if (response.data.success) {
                setSuccess('Material devuelto exitosamente');
                fetchRegistros();
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al devolver material');
            setTimeout(() => setError(''), 3000);
        } finally {
            setUpdatingId(null);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'activo':
                return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
            case 'vencido':
                return 'bg-red-500/20 text-red-400 border-red-500/50';
            case 'devuelto':
                return 'bg-green-500/20 text-green-400 border-green-500/50';
            case 'devuelto_retraso':
                return 'bg-orange-500/20 text-orange-400 border-orange-500/50';
            default:
                return 'bg-slate-500/20 text-slate-400 border-slate-500/50';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'activo':
                return 'Activo';
            case 'vencido':
                return 'Vencido';
            case 'devuelto':
                return 'Devuelto';
            case 'devuelto_retraso':
                return 'Devuelto con Retraso';
            default:
                return status;
        }
    };

    const isExpiringSoon = (fecha: string | null | undefined) => {
        if (!fecha) return false;
        const expirationDate = new Date(fecha);
        const today = new Date();
        const diffDays = Math.ceil((expirationDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays <= 3 && diffDays >= 0;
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
            <div>
                <h1 className="text-3xl font-bold text-white">Registros</h1>
                <p className="text-slate-400 mt-1">Gestión de préstamos y devoluciones</p>
            </div>

            {/* Filters */}
            <div className="card p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Folio Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Buscar por folio o prestador..."
                            className="input pl-10"
                            value={folioSearch}
                            onChange={(e) => setFolioSearch(e.target.value)}
                        />
                    </div>

                    {/* Status Filter */}
                    <select
                        className="input"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">Todos los estados</option>
                        <option value="activo">Activo</option>
                        <option value="devuelto">Devuelto</option>
                        <option value="vencido">Vencido</option>
                    </select>

                    {/* Sort By */}
                    <div className="relative">
                        <ArrowUpDown className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <select
                            className="input pl-10"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest')}
                        >
                            <option value="newest">Más recientes</option>
                            <option value="oldest">Más antiguos</option>
                        </select>
                    </div>
                </div>

                <div className="mt-4 flex items-center gap-4 text-sm">
                    <span className="text-slate-400">
                        Mostrando <span className="text-white font-medium">{filteredRegistros.length}</span> de{' '}
                        <span className="text-white font-medium">{registros.length}</span> registros
                    </span>
                </div>
            </div>

            {/* Registros Table */}
            <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-700 border-b border-slate-600">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                                    Folio
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                                    Material
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                                    Estado
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                                    Fecha Creación
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {filteredRegistros.map((registro) => {
                                const status = calculateStatus(registro);

                                return (
                                    <tr
                                        key={registro.id}
                                        onClick={() => setSelectedRegistro(registro)}
                                        className="hover:bg-slate-700 transition-colors cursor-pointer"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <FileText className="h-4 w-4 text-emerald-400" />
                                                <span className="font-medium text-white">{registro.txt_folio || 'N/A'}</span>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <Package2 className="h-4 w-4 text-blue-400" />
                                                <span className="text-slate-300">{registro.material_nombre || 'N/A'}</span>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(status)}`}>
                                                {getStatusLabel(status)}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2 text-slate-300">
                                                <Calendar className="h-4 w-4 text-slate-400" />
                                                {registro.dte_fecha_creacion
                                                    ? new Date(registro.dte_fecha_creacion).toLocaleDateString('es-MX')
                                                    : 'N/A'}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {filteredRegistros.length === 0 && (
                    <div className="text-center py-12">
                        <FileText size={48} className="mx-auto text-slate-600 mb-3" />
                        <p className="text-slate-400">No se encontraron registros</p>
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            {selectedRegistro && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold text-white">Detalles del Registro</h3>
                            <button
                                onClick={() => setSelectedRegistro(null)}
                                className="text-slate-400 hover:text-white transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-4">
                            {/* Folio */}
                            <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <FileText className="h-5 w-5 text-emerald-400" />
                                    <label className="text-sm font-medium text-slate-400">Folio</label>
                                </div>
                                <p className="text-lg font-semibold text-white">{selectedRegistro.txt_folio || 'N/A'}</p>
                            </div>

                            {/* Material */}
                            <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Package2 className="h-5 w-5 text-blue-400" />
                                    <label className="text-sm font-medium text-slate-400">Material</label>
                                </div>
                                <p className="text-lg font-semibold text-white">{selectedRegistro.material_nombre || 'N/A'}</p>
                            </div>

                            {/* Grid de detalles */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
                                    <label className="text-sm font-medium text-slate-400 block mb-1">Prestador</label>
                                    <p className="text-white">{selectedRegistro.txt_prestador || 'N/A'}</p>
                                </div>

                                <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
                                    <label className="text-sm font-medium text-slate-400 block mb-1">Unidades</label>
                                    <p className="text-white font-semibold">{selectedRegistro.int_unidades}</p>
                                </div>

                                <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
                                    <label className="text-sm font-medium text-slate-400 block mb-1">Semestre</label>
                                    <p className="text-white">{selectedRegistro.semestre ? `${selectedRegistro.semestre}°` : 'N/A'}</p>
                                </div>

                                <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
                                    <label className="text-sm font-medium text-slate-400 block mb-1">Stock Actual</label>
                                    <p className="text-white">{selectedRegistro.int_stock ?? 'N/A'}</p>
                                </div>

                                <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
                                    <label className="text-sm font-medium text-slate-400 block mb-1">Fecha Creación</label>
                                    <p className="text-white">
                                        {selectedRegistro.dte_fecha_creacion
                                            ? new Date(selectedRegistro.dte_fecha_creacion).toLocaleDateString('es-MX')
                                            : 'N/A'}
                                    </p>
                                </div>

                                <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
                                    <label className="text-sm font-medium text-slate-400 block mb-1">Fecha Expiración</label>
                                    <p className="text-white">
                                        {selectedRegistro.dte_fecha_expiracion
                                            ? new Date(selectedRegistro.dte_fecha_expiracion).toLocaleDateString('es-MX')
                                            : 'N/A'}
                                    </p>
                                </div>
                            </div>

                            {/* Estado */}
                            <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
                                <label className="text-sm font-medium text-slate-400 block mb-2">Estado</label>
                                <span className={`px-4 py-2 rounded-full text-sm font-medium border inline-block ${getStatusColor(calculateStatus(selectedRegistro))}`}>
                                    {getStatusLabel(calculateStatus(selectedRegistro))}
                                </span>
                            </div>

                            {/* Acción */}
                            {calculateStatus(selectedRegistro) === 'activo' && (
                                <button
                                    onClick={() => {
                                        handleUpdateStatus(selectedRegistro.id);
                                        setSelectedRegistro(null);
                                    }}
                                    disabled={updatingId === selectedRegistro.id}
                                    className="w-full px-4 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                                >
                                    {updatingId === selectedRegistro.id ? (
                                        <>
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                            Procesando...
                                        </>
                                    ) : (
                                        <>
                                            <RefreshCw className="h-5 w-5" />
                                            Marcar como Devuelto
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
