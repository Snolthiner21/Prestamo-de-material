import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';


import {
    ShoppingCart,
    Package,
    AlertCircle,
    CheckCircle2,
    X,
    Plus,
    Minus,
    Loader2,
    LogOut,
    GraduationCap,
} from 'lucide-react';

// ==================== INTERFACES ====================

interface Material {
    id: number;
    txt_nombre_material: string;
    txt_observacion: string | null;
    int_stock: number;
}

interface MaterialSolicitud {
    id: number;
    nombre: string;
    descripcion: string | null;
    cantidad: number;
}

// ==================== HELPER FUNCTIONS ====================

const generarFolio = (): string => {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    const aleatorio = Math.floor(1000 + Math.random() * 9000);

    return `SM-${año}${mes}${dia}-${aleatorio}`;
};

const obtenerFechaExpiracion = (): string => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + 1);
    return fecha.toISOString().split('T')[0];
};

// ==================== MAIN COMPONENT ====================

export default function SolicitudMaterial() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [materialesDisponibles, setMaterialesDisponibles] = useState<Material[]>([]);
    const [materialesSolicitud, setMaterialesSolicitud] = useState<MaterialSolicitud[]>([]);
    const [busqueda, setBusqueda] = useState('');
    const [semestre, setSemestre] = useState<number>(1);
    const [mostrarAgotados, setMostrarAgotados] = useState(true);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
    const [folioGenerado, setFolioGenerado] = useState('');
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');
    const [cargando, setCargando] = useState(false);
    const [cargandoMateriales, setCargandoMateriales] = useState(true);

    useEffect(() => {
        const cargarMateriales = async () => {
            try {
                setCargandoMateriales(true);
                const response = await api.get('/materials');
                if (response.data.success) {
                    setMaterialesDisponibles(response.data.data);
                }
            } catch (err) {
                const mensaje = err instanceof Error ? err.message : 'Error desconocido';
                setError(`Error al cargar materiales: ${mensaje}`);
            } finally {
                setCargandoMateriales(false);
            }
        };
        cargarMateriales();
    }, []);

    const materialesFiltrados = materialesDisponibles.filter((m) => {
        const coincideBusqueda =
            m.txt_nombre_material.toLowerCase().includes(busqueda.toLowerCase()) ||
            (m.txt_observacion?.toLowerCase().includes(busqueda.toLowerCase()) ?? false);
        if (!mostrarAgotados && (m.int_stock || 0) <= 0) return false;
        return coincideBusqueda;
    });

    const materialesDisponiblesCount = materialesDisponibles.filter(m => (m.int_stock || 0) > 0).length;
    const materialesAgotadosCount = materialesDisponibles.filter(m => (m.int_stock || 0) === 0).length;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const agregarMaterial = (material: Material) => {
        if ((material.int_stock || 0) <= 0) {
            setError('Este material no tiene stock disponible');
            setTimeout(() => setError(''), 3000);
            return;
        }

        const yaExiste = materialesSolicitud.find((m) => m.id === material.id);
        if (yaExiste) {
            setError('Este material ya está en tu solicitud');
            setTimeout(() => setError(''), 3000);
            return;
        }

        const nuevoMaterial: MaterialSolicitud = {
            id: material.id,
            nombre: material.txt_nombre_material,
            descripcion: material.txt_observacion,
            cantidad: 1,
        };

        setMaterialesSolicitud([...materialesSolicitud, nuevoMaterial]);
        setError('');
    };

    const incrementarCantidad = (materialId: number) => {
        setMaterialesSolicitud(
            materialesSolicitud.map((m) =>
                m.id === materialId ? { ...m, cantidad: m.cantidad + 1 } : m
            )
        );
    };

    const decrementarCantidad = (materialId: number) => {
        setMaterialesSolicitud(
            materialesSolicitud.map((m) =>
                m.id === materialId && m.cantidad > 1
                    ? { ...m, cantidad: m.cantidad - 1 }
                    : m
            )
        );
    };

    const eliminarMaterial = (materialId: number) => {
        setMaterialesSolicitud(
            materialesSolicitud.filter((m) => m.id !== materialId)
        );
    };

    const handleGenerarFolio = () => {
        if (materialesSolicitud.length === 0) {
            setError('Debes agregar al menos un material a tu solicitud');
            setTimeout(() => setError(''), 3000);
            return;
        }

        const folio = generarFolio();
        setFolioGenerado(folio);
        setMostrarModal(true);
        setError('');
    };

    const handleConfirmarSolicitud = async () => {
        setCargando(true);
        setError('');

        try {
            const response = await api.post('/registros/solicitud', {
                int_id_usuario: user?.id,
                txt_folio: folioGenerado,
                txt_prestador: user?.nombre || user?.login || 'Usuario',
                semestre: semestre,
                dte_fecha_creacion: new Date().toISOString().split('T')[0],
                materiales: materialesSolicitud.map((m) => ({
                    int_id_material: m.id,
                    int_cantidad: m.cantidad,
                })),
            });

            if (response.data.success) {
                setMostrarModal(false);
                setMostrarConfirmacion(true);
                setMaterialesSolicitud([]);
                setBusqueda('');
                setExito(response.data.message || 'Solicitud registrada exitosamente');

                // Reload materials
                const materialsResponse = await api.get('/materials');
                if (materialsResponse.data.success) {
                    setMaterialesDisponibles(materialsResponse.data.data);
                }

                setTimeout(() => {
                    setMostrarConfirmacion(false);
                    setExito('');
                }, 4000);
            }
        } catch (err: any) {
            const mensaje = err.response?.data?.error || err.message || 'Error desconocido';
            setError(`Error al procesar la solicitud: ${mensaje}`);
            setMostrarModal(false);
        } finally {
            setCargando(false);
        }
    };

    const handleCancelar = () => {
        setMostrarModal(false);
        setFolioGenerado('');
    };

    const totalMateriales = materialesSolicitud.reduce((sum, m) => sum + m.cantidad, 0);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8 flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
                            <ShoppingCart className="w-8 h-8 text-emerald-400" />
                            Solicitud de Materiales
                        </h1>
                        <p className="text-slate-400">
                            Bienvenido, <span className="font-semibold text-emerald-300">{user?.nombre || user?.login}</span>
                        </p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-semibold transition-colors flex items-center gap-2"
                    >
                        <LogOut className="w-5 h-5" />
                        Salir
                    </button>
                </div>

                {/* Alerts */}
                {error && (
                    <div className="mb-4 p-4 bg-red-900/30 border border-red-700 rounded-lg flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                        <p className="text-red-200">{error}</p>
                    </div>
                )}

                {exito && (
                    <div className="mb-4 p-4 bg-emerald-900/30 border border-emerald-700 rounded-lg flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <p className="text-emerald-200">{exito}</p>
                    </div>
                )}

                <div className="grid md:grid-cols-3 gap-6">
                    {/* Materials catalog */}
                    <div className="md:col-span-2">
                        <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-6 shadow-xl">
                            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                                <Package className="w-5 h-5 text-blue-400" />
                                Materiales Disponibles
                            </h2>

                            <div className="mb-6">
                                <input
                                    type="text"
                                    placeholder="Buscar por nombre o descripción..."
                                    value={busqueda}
                                    onChange={(e) => setBusqueda(e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400 text-white placeholder-slate-400 mb-3"
                                />

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id="mostrar-agotados"
                                            checked={mostrarAgotados}
                                            onChange={(e) => setMostrarAgotados(e.target.checked)}
                                            className="mr-2 w-4 h-4 text-emerald-600 bg-slate-800 border-slate-600 rounded focus:ring-emerald-500"
                                        />
                                        <label htmlFor="mostrar-agotados" className="text-sm text-slate-400">
                                            Mostrar materiales agotados
                                        </label>
                                    </div>

                                    <div className="text-sm text-slate-400">
                                        <span className="text-emerald-300">{materialesDisponiblesCount}</span> disponibles /{' '}
                                        <span className="text-red-300">{materialesAgotadosCount}</span> agotados
                                    </div>
                                </div>
                            </div>

                            {cargandoMateriales ? (
                                <div className="flex items-center justify-center py-8">
                                    <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                                    <span className="ml-2 text-slate-400">Cargando materiales...</span>
                                </div>
                            ) : materialesFiltrados.length === 0 ? (
                                <div className="text-center py-8 text-slate-400">
                                    {materialesDisponibles.length === 0
                                        ? 'No hay materiales en el inventario'
                                        : 'No se encontraron materiales con esa búsqueda'}
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-96 overflow-y-auto">
                                    {materialesFiltrados.map((material) => {
                                        const tieneStock = (material.int_stock || 0) > 0;
                                        return (
                                            <div
                                                key={material.id}
                                                className={`bg-slate-900/50 border rounded-lg p-4 transition-colors ${tieneStock
                                                    ? 'border-slate-600 hover:border-emerald-500'
                                                    : 'border-slate-700 hover:border-slate-500'
                                                    }`}
                                            >
                                                <div className="flex justify-between items-start mb-2">
                                                    <h3
                                                        className={`font-semibold ${tieneStock ? 'text-emerald-300' : 'text-slate-400'
                                                            }`}
                                                    >
                                                        {material.txt_nombre_material}
                                                    </h3>
                                                    <span
                                                        className={`text-xs px-2 py-1 rounded ${tieneStock
                                                            ? 'bg-blue-900/50 text-blue-200'
                                                            : 'bg-red-900/30 text-red-300'
                                                            }`}
                                                    >
                                                        Stock: {material.int_stock || 0}
                                                        {!tieneStock && ' (Agotado)'}
                                                    </span>
                                                </div>

                                                {material.txt_observacion && (
                                                    <p className="text-sm text-slate-400 mb-3">
                                                        {material.txt_observacion}
                                                    </p>
                                                )}

                                                <button
                                                    onClick={() => agregarMaterial(material)}
                                                    disabled={!tieneStock}
                                                    className={`w-full px-3 py-2 rounded-lg font-medium transition-colors text-sm ${tieneStock
                                                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                                                        : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                                                        }`}
                                                >
                                                    {tieneStock ? 'Agregar a solicitud' : 'Sin stock disponible'}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Request summary */}
                    <div>
                        <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-6 shadow-xl sticky top-6">
                            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                                <ShoppingCart className="w-5 h-5 text-yellow-400" />
                                Mi Solicitud
                            </h2>

                            {/* Semester selector */}
                            <div className="mb-6 bg-slate-900/50 border border-slate-600 rounded-lg p-4">
                                <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                                    <GraduationCap className="w-4 h-4 text-blue-400" />
                                    Semestre
                                </label>
                                <select
                                    value={semestre}
                                    onChange={(e) => setSemestre(parseInt(e.target.value))}
                                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                                >
                                    {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                                        <option key={sem} value={sem}>
                                            {sem}° Semestre
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {materialesSolicitud.length === 0 ? (
                                <p className="text-center text-slate-400 py-8">
                                    Sin materiales seleccionados
                                </p>
                            ) : (
                                <>
                                    <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
                                        {materialesSolicitud.map((material) => (
                                            <div
                                                key={material.id}
                                                className="bg-slate-900/50 rounded-lg p-3 border border-slate-600"
                                            >
                                                <div className="flex justify-between items-start mb-2">
                                                    <h4 className="font-medium text-sm">{material.nombre}</h4>
                                                    <button
                                                        onClick={() => eliminarMaterial(material.id)}
                                                        className="text-red-400 hover:text-red-300 transition-colors"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                <div className="flex items-center justify-between">
                                                    <button
                                                        onClick={() => decrementarCantidad(material.id)}
                                                        className="p-1 hover:bg-slate-700 rounded transition-colors"
                                                    >
                                                        <Minus className="w-4 h-4" />
                                                    </button>

                                                    <span className="font-semibold px-3">{material.cantidad}</span>

                                                    <button
                                                        onClick={() => incrementarCantidad(material.id)}
                                                        className="p-1 hover:bg-slate-700 rounded transition-colors"
                                                    >
                                                        <Plus className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="border-t border-slate-600 pt-4 mb-4">
                                        <div className="flex justify-between text-sm mb-2">
                                            <span className="text-slate-400">Materiales seleccionados:</span>
                                            <span className="font-semibold">{materialesSolicitud.length}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-400">Total de unidades:</span>
                                            <span className="font-semibold">{totalMateriales}</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleGenerarFolio}
                                        disabled={cargando}
                                        className="w-full px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                                    >
                                        {cargando ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Procesando...
                                            </>
                                        ) : (
                                            'Generar Folio'
                                        )}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal: Folio generated */}
            {mostrarModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 max-w-md w-full shadow-2xl">
                        <h3 className="text-2xl font-bold mb-4 text-emerald-300">
                            Folio Generado
                        </h3>

                        <div className="bg-slate-900/50 border-2 border-emerald-400 rounded-lg p-4 mb-4 text-center">
                            <p className="text-sm text-slate-400 mb-2">Tu número de folio es:</p>
                            <p className="text-2xl font-mono font-bold text-emerald-300">
                                {folioGenerado}
                            </p>
                        </div>

                        <div className="mb-4 bg-slate-900/30 border border-slate-600 rounded-lg p-3">
                            <div className="flex items-center justify-between">
                                <span className="text-slate-400 flex items-center gap-2">
                                    <GraduationCap className="w-4 h-4" />
                                    Semestre:
                                </span>
                                <span className="font-semibold text-blue-300">{semestre}°</span>
                            </div>
                        </div>

                        <div className="mb-6 bg-slate-900/30 border border-slate-600 rounded-lg p-4">
                            <label className="text-sm font-medium text-slate-300 mb-2 block">
                                Fecha de Expiración
                            </label>
                            <p className="text-slate-400 text-sm">
                                La fecha de expiración se calculará automáticamente según los días de entrega configurados para cada material.
                            </p>
                        </div>

                        <p className="text-slate-300 mb-6 text-sm">
                            Presiona "Confirmar" para registrar tu solicitud y reducir el stock
                            de los materiales.
                        </p>

                        <div className="flex gap-3">
                            <button
                                onClick={handleCancelar}
                                disabled={cargando}
                                className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 rounded-lg font-medium transition-colors"
                            >
                                Cancelar
                            </button>

                            <button
                                onClick={handleConfirmarSolicitud}
                                disabled={cargando}
                                className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                            >
                                {cargando ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Confirmando...
                                    </>
                                ) : (
                                    'Confirmar'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Success confirmation */}
            {mostrarConfirmacion && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 max-w-md w-full shadow-2xl text-center">
                        <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto mb-4" />

                        <h3 className="text-2xl font-bold mb-2 text-emerald-300">
                            ¡Solicitud Registrada!
                        </h3>

                        <p className="text-slate-300 mb-4">
                            Tu solicitud de materiales ha sido registrada exitosamente y el
                            stock ha sido actualizado.
                        </p>

                        <div className="bg-slate-900/50 rounded-lg p-3 mb-4">
                            <p className="text-sm text-slate-400 mb-1">Folio:</p>
                            <p className="font-mono font-semibold text-emerald-300 mb-3">
                                {folioGenerado}
                            </p>

                            <p className="text-sm text-slate-400 mb-1">Semestre:</p>
                            <p className="font-semibold text-blue-300 mb-3">{semestre}°</p>

                            <p className="text-sm text-slate-400 mb-1">Fecha de expiración:</p>
                            <p className="font-semibold text-yellow-300">
                                {obtenerFechaExpiracion()}
                            </p>
                        </div>

                        <p className="text-xs text-slate-500 mb-4">
                            Recuerda usar los materiales antes de esta fecha
                        </p>

                        <button
                            onClick={() => setMostrarConfirmacion(false)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-semibold transition-colors text-white"
                        >
                            Aceptar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
