import { useState, useMemo, useEffect } from 'react';
import { Search, Package, User, Award, BookOpen, X, FileText, Calendar } from 'lucide-react';
import api from '../services/api';
import { ApiResponse } from '../types';

interface Loan {
    folio: string;
    name: string;
    material: string;
    units: number;
    creationDate: string;
    expirationDate: string;
    stock: number;
    semester: string;
}

interface LoanApi {
    txt_folio: string;
    txt_prestador: string;
    material_nombre: string;
    int_unidades: number;
    dte_fecha_creacion: string;
    dte_fecha_expiracion: string;
    int_stock: number;
    semestre: number;
}

export default function Reportes() {
    const [loans, setLoans] = useState<Loan[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        fetchLoans();
    }, []);

    const fetchLoans = async () => {
        try {
            const response = await api.get<ApiResponse<LoanApi[]>>('/registros');
            if (response.data.success && response.data.data) {
                const mappedLoans: Loan[] = response.data.data.map((item: LoanApi) => ({
                    folio: item.txt_folio || 'N/A',
                    name: item.txt_prestador || 'N/A',
                    material: item.material_nombre || 'Material desconocido',
                    units: item.int_unidades || 0,
                    creationDate: item.dte_fecha_creacion || '',
                    expirationDate: item.dte_fecha_expiracion || '',
                    stock: item.int_stock || 0,
                    semester: item.semestre ? `${item.semestre}°` : 'N/A',
                }));
                setLoans(mappedLoans);
            }
        } catch (error) {
            console.error('Error fetching loans:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredLoans = useMemo(() => {
        return loans.filter((loan) => {
            const term = searchTerm.toLowerCase();

            const material = String(loan.material || '').toLowerCase();
            const name = String(loan.name || '').toLowerCase();
            const semester = String(loan.semester || '').toLowerCase();

            const matchesSearch =
                material.includes(term) || name.includes(term) || semester.includes(term);

            // Filtro por rango de fechas de creación
            if (startDate && endDate) {
                const loanDate = new Date(loan.creationDate);
                const start = new Date(startDate);
                const end = new Date(endDate);
                return matchesSearch && loanDate >= start && loanDate <= end;
            }

            return matchesSearch;
        });
    }, [loans, searchTerm, startDate, endDate]);

    const mostBorrowedMaterial = useMemo(() => {
        const map = new Map<string, number>();
        filteredLoans.forEach((loan) => {
            map.set(loan.material, (map.get(loan.material) || 0) + loan.units);
        });

        let best = { material: '', count: 0 };
        map.forEach((count, material) => {
            if (count > best.count) best = { material, count };
        });

        return best;
    }, [filteredLoans]);

    const mostActiveSemester = useMemo(() => {
        const map = new Map<string, number>();

        filteredLoans.forEach((loan) => {
            map.set(loan.semester, (map.get(loan.semester) || 0) + loan.units);
        });

        let best = { semester: '', count: 0 };
        map.forEach((count, semester) => {
            if (count > best.count) best = { semester, count };
        });

        return best;
    }, [filteredLoans]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white">Reportes de Préstamos</h1>
                <p className="text-slate-400 mt-1">Análisis y estadísticas de préstamos de materiales</p>
            </div>

            {/* Search */}
            <div className="card p-6">
                <label className="label">Buscar préstamo</label>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar por material, estudiante o semestre..."
                        className="input pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Date Filter */}
            <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                    <label className="label">Filtrar por rango de fecha de creación</label>
                    {(startDate || endDate) && (
                        <button
                            onClick={() => {
                                setStartDate('');
                                setEndDate('');
                            }}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-lg transition-colors"
                        >
                            <X size={16} />
                            Limpiar filtro
                        </button>
                    )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs text-slate-400 block mb-2">Fecha inicial</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="date"
                                className="input pl-10"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs text-slate-400 block mb-2">Fecha final</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="date"
                                className="input pl-10"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
                {startDate && endDate && (
                    <p className="mt-4 text-sm text-slate-400">
                        Mostrando préstamos creados entre{' '}
                        <span className="font-semibold text-white">{startDate}</span> y{' '}
                        <span className="font-semibold text-white">{endDate}</span>
                    </p>
                )}
            </div>

            {/* Dashboard Widgets */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Material más prestado */}
                <div className="card p-6 bg-gradient-to-br from-purple-600 to-purple-700 border-purple-500">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center">
                            <Award className="h-6 w-6 text-white" />
                        </div>
                        <h2 className="text-xl font-semibold text-white">Material Más Prestado</h2>
                    </div>
                    <div className="bg-white/20 p-4 rounded-xl backdrop-blur-md">
                        <p className="text-2xl font-bold text-white">
                            {mostBorrowedMaterial.material || 'N/A'}
                        </p>
                        <p className="mt-1 text-white/90">
                            <span className="font-semibold">{mostBorrowedMaterial.count}</span> unidades
                            prestadas
                        </p>
                    </div>
                </div>

                {/* Semestre más activo */}
                <div className="card p-6 bg-gradient-to-br from-orange-500 to-orange-600 border-orange-400">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center">
                            <BookOpen className="h-6 w-6 text-white" />
                        </div>
                        <h2 className="text-xl font-semibold text-white">Semestre Más Activo</h2>
                    </div>
                    <div className="bg-white/20 p-4 rounded-xl backdrop-blur-md">
                        <p className="text-2xl font-bold text-white">
                            {mostActiveSemester.semester || 'N/A'}
                        </p>
                        <p className="mt-1 text-white/90">
                            <span className="font-semibold">{mostActiveSemester.count}</span> unidades
                            prestadas
                        </p>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-700 border-b border-slate-600">
                            <tr>
                                {['Folio', 'Nombre', 'Material', 'Unidades', 'Expiración', 'Stock', 'Semestre'].map(
                                    (h) => (
                                        <th
                                            key={h}
                                            className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider"
                                        >
                                            {h}
                                        </th>
                                    )
                                )}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-700">
                            {filteredLoans.map((loan) => (
                                <tr key={loan.folio} className="hover:bg-slate-700 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <FileText className="h-4 w-4 text-emerald-400" />
                                            <span className="font-medium text-white">{loan.folio}</span>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2 text-slate-300">
                                            <User size={16} className="text-slate-400" />
                                            {loan.name}
                                        </div>
                                    </td>

                                    <td className="px-6 py-4 text-white">{loan.material}</td>
                                    <td className="px-6 py-4 text-slate-300">{loan.units}</td>
                                    <td className="px-6 py-4 text-slate-300">
                                        {loan.expirationDate
                                            ? new Date(loan.expirationDate).toLocaleDateString('es-MX')
                                            : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 text-slate-300">{loan.stock}</td>
                                    <td className="px-6 py-4 text-slate-300">{loan.semester}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredLoans.length === 0 && (
                    <div className="text-center py-12">
                        <Package size={48} className="mx-auto text-slate-600 mb-3" />
                        <p className="text-slate-400">No se encontraron resultados</p>
                    </div>
                )}
            </div>

            <p className="text-right text-slate-400 text-sm">
                Mostrando <span className="font-semibold text-white">{filteredLoans.length}</span> de{' '}
                {loans.length} préstamos
            </p>
        </div>
    );
}
