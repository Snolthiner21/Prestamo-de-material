import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, Clock, Package, User, Calendar, Loader2 } from 'lucide-react';
import api from '../services/api';
import { Alerta, ApiResponse } from '../types';

export default function Alertas() {
    const [alertas, setAlertas] = useState<Alerta[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('unread');
    const [updating, setUpdating] = useState<number | null>(null);

    useEffect(() => {
        fetchAlertas();
    }, [filter]);

    const fetchAlertas = async () => {
        try {
            const params = filter === 'all' ? '' : `?visto=${filter === 'read'}`;
            const response = await api.get<ApiResponse<Alerta[]>>(`/alertas${params}`);
            if (response.data.success && response.data.data) {
                setAlertas(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching alertas:', error);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id: number) => {
        setUpdating(id);
        try {
            const response = await api.put<ApiResponse<any>>(`/alertas/${id}/read`);
            if (response.data.success) {
                fetchAlertas();
            }
        } catch (error) {
            console.error('Error marking alert as read:', error);
        } finally {
            setUpdating(null);
        }
    };

    const getAlertIcon = (visto: boolean) => {
        if (visto) {
            return <CheckCircle className="h-5 w-5 text-green-400" />;
        }
        return <AlertCircle className="h-5 w-5 text-yellow-400" />;
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-MX', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const calculateDaysOverdue = (fechaCreacion: string, diasEntrega: number) => {
        const creacion = new Date(fechaCreacion);
        const vencimiento = new Date(creacion);
        vencimiento.setDate(vencimiento.getDate() + diasEntrega);
        const hoy = new Date();
        const diff = Math.floor((hoy.getTime() - vencimiento.getTime()) / (1000 * 60 * 60 * 24));
        return diff > 0 ? diff : 0;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-12 w-12 animate-spin text-emerald-500" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white">Alertas de Materiales</h1>
                <p className="text-slate-400 mt-1">Gestión de préstamos vencidos y notificaciones</p>
            </div>

            {/* Filters */}
            <div className="card p-6">
                <div className="flex items-center gap-4">
                    <label className="label">Filtrar por:</label>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setFilter('unread')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'unread'
                                ? 'bg-yellow-600 text-white'
                                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                }`}
                        >
                            No vistas
                        </button>
                        <button
                            onClick={() => setFilter('read')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'read'
                                ? 'bg-green-600 text-white'
                                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                }`}
                        >
                            Vistas
                        </button>
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'all'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                }`}
                        >
                            Todas
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card p-6 bg-gradient-to-br from-yellow-600 to-yellow-700 border-yellow-500">
                    <div className="flex items-center gap-3">
                        <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center">
                            <AlertCircle className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <p className="text-white/80 text-sm">No Vistas</p>
                            <p className="text-2xl font-bold text-white">
                                {alertas.filter((a) => !a.bit_visto).length}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="card p-6 bg-gradient-to-br from-green-600 to-green-700 border-green-500">
                    <div className="flex items-center gap-3">
                        <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center">
                            <CheckCircle className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <p className="text-white/80 text-sm">Vistas</p>
                            <p className="text-2xl font-bold text-white">
                                {alertas.filter((a) => a.bit_visto).length}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="card p-6 bg-gradient-to-br from-purple-600 to-purple-700 border-purple-500">
                    <div className="flex items-center gap-3">
                        <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center">
                            <Clock className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <p className="text-white/80 text-sm">Total</p>
                            <p className="text-2xl font-bold text-white">{alertas.length}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Alerts List */}
            <div className="space-y-4">
                {alertas.length === 0 ? (
                    <div className="card p-12 text-center">
                        <AlertCircle className="h-16 w-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400 text-lg">No hay alertas para mostrar</p>
                    </div>
                ) : (
                    alertas.map((alerta) => {
                        const diasVencidos = calculateDaysOverdue(
                            alerta.dte_fecha_creacion_folio,
                            alerta.int_dias_entrega
                        );

                        return (
                            <div
                                key={alerta.id}
                                className={`card p-6 transition-all ${alerta.bit_visto ? 'opacity-60' : 'border-yellow-500/50'
                                    }`}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="mt-1">{getAlertIcon(alerta.bit_visto)}</div>

                                        <div className="flex-1 space-y-3">
                                            {/* Header */}
                                            <div>
                                                <h3 className="text-lg font-semibold text-white">
                                                    Material Vencido - Folio: {alerta.txt_folio}
                                                </h3>
                                                <p className="text-sm text-slate-400">
                                                    {formatDate(alerta.dte_fecha_alerta)}
                                                </p>
                                            </div>

                                            {/* Details Grid */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="flex items-center gap-2">
                                                    <User className="h-4 w-4 text-slate-400" />
                                                    <div>
                                                        <p className="text-xs text-slate-400">Alumno</p>
                                                        <p className="text-white font-medium">
                                                            {alerta.txt_nombre_alumno}
                                                        </p>
                                                        {alerta.txt_matricula && (
                                                            <p className="text-xs text-slate-400">
                                                                Mat: {alerta.txt_matricula}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Package className="h-4 w-4 text-slate-400" />
                                                    <div>
                                                        <p className="text-xs text-slate-400">Material</p>
                                                        <p className="text-white font-medium">
                                                            {alerta.txt_material}
                                                        </p>
                                                        <p className="text-xs text-slate-400">
                                                            Cantidad: {alerta.int_cantidad}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4 text-slate-400" />
                                                    <div>
                                                        <p className="text-xs text-slate-400">Fecha de creación</p>
                                                        <p className="text-white font-medium">
                                                            {new Date(
                                                                alerta.dte_fecha_creacion_folio
                                                            ).toLocaleDateString('es-MX')}
                                                        </p>
                                                        <p className="text-xs text-slate-400">
                                                            Días permitidos: {alerta.int_dias_entrega}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-4 w-4 text-red-400" />
                                                    <div>
                                                        <p className="text-xs text-slate-400">Días vencidos</p>
                                                        <p className="text-red-400 font-bold text-lg">
                                                            {diasVencidos} días
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Message */}
                                            {alerta.txt_mensaje && (
                                                <div className="bg-slate-700/50 p-3 rounded-lg">
                                                    <p className="text-sm text-slate-300">{alerta.txt_mensaje}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action Button */}
                                    {!alerta.bit_visto && (
                                        <button
                                            onClick={() => markAsRead(alerta.id)}
                                            disabled={updating === alerta.id}
                                            className="btn-primary flex items-center gap-2 whitespace-nowrap"
                                        >
                                            {updating === alerta.id ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                    Marcando...
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="h-4 w-4" />
                                                    Marcar como vista
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
