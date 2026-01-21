import { useEffect, useState } from 'react';
import { Package, FileText, AlertTriangle, Bell } from 'lucide-react';
import api from '../services/api';
import { DashboardStats, ApiResponse, Historico } from '../types';

export default function Dashboard() {
    const [stats, setStats] = useState<DashboardStats>({
        totalMaterials: 0,
        activeRegistros: 0,
        lowStockMaterials: 0,
        unreadAlerts: 0,
    });
    const [recentActivity, setRecentActivity] = useState<Historico[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            console.log('Fetching dashboard data...');
            const [statsRes, activityRes] = await Promise.all([
                api.get<ApiResponse<DashboardStats>>('/dashboard/stats'),
                api.get<ApiResponse<Historico[]>>('/dashboard/recent-activity?limit=10'),
            ]);

            console.log('Stats response:', statsRes.data);
            console.log('Activity response:', activityRes.data);

            if (statsRes.data.success && statsRes.data.data) {
                setStats(statsRes.data.data);
            } else {
                console.error('Stats response not successful:', statsRes.data);
            }

            if (activityRes.data.success && activityRes.data.data) {
                setRecentActivity(activityRes.data.data);
            } else {
                console.error('Activity response not successful:', activityRes.data);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        {
            title: 'Total Materiales',
            value: stats.totalMaterials,
            icon: Package,
            color: 'from-blue-500 to-blue-700',
            bgColor: 'bg-blue-500/10',
            textColor: 'text-blue-500',
        },
        {
            title: 'Registros Activos',
            value: stats.activeRegistros,
            icon: FileText,
            color: 'from-green-500 to-green-700',
            bgColor: 'bg-green-500/10',
            textColor: 'text-green-500',
        },
        {
            title: 'Stock Bajo',
            value: stats.lowStockMaterials,
            icon: AlertTriangle,
            color: 'from-yellow-500 to-yellow-700',
            bgColor: 'bg-yellow-500/10',
            textColor: 'text-yellow-500',
        },
        {
            title: 'Alertas Pendientes',
            value: stats.unreadAlerts,
            icon: Bell,
            color: 'from-red-500 to-red-700',
            bgColor: 'bg-red-500/10',
            textColor: 'text-red-500',
        },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white">Dashboard</h1>
                <p className="text-dark-400 mt-1">Monitoreo de material escolar</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat) => (
                    <div key={stat.title} className="card p-6 hover:shadow-xl transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-dark-400 text-sm font-medium">{stat.title}</p>
                                <p className="text-3xl font-bold text-white mt-2">{stat.value}</p>
                            </div>
                            <div className={`h-14 w-14 ${stat.bgColor} rounded-xl flex items-center justify-center`}>
                                <stat.icon className={`h-7 w-7 ${stat.textColor}`} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Activity */}
            <div className="card p-6">
                <h2 className="text-xl font-bold text-white mb-4">Actividad Reciente</h2>
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                    {recentActivity.length === 0 ? (
                        <p className="text-dark-400 text-center py-8">No hay actividad reciente</p>
                    ) : (
                        recentActivity.map((activity) => (
                            <div
                                key={activity.id}
                                className="flex items-start gap-4 p-4 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors"
                            >
                                <div className="h-10 w-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                                    {activity.id_usuario}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-white font-medium">{activity.accion}</p>
                                    {activity.detalles && (
                                        <p className="text-dark-400 text-sm mt-1">{activity.detalles}</p>
                                    )}
                                    <p className="text-dark-500 text-xs mt-1">
                                        {new Date(activity.created_at).toLocaleString('es-MX')}
                                    </p>
                                </div>
                                {activity.folio && (
                                    <span className="px-3 py-1 bg-primary-500/20 text-primary-400 text-xs font-medium rounded-full">
                                        {activity.folio}
                                    </span>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
