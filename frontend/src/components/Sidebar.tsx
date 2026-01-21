import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, FileText, LogOut, ShoppingCart, BarChart3, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
    const { user, logout, canAccessAdminFeatures } = useAuth();

    // Define navigation items based on user role
    const getNavItems = () => {
        // Alumnos only see "Solicitar Material"
        if (user?.tipo_usuario === 'alumno') {
            return [
                { to: '/solicitud-material', icon: ShoppingCart, label: 'Solicitar Material' },
            ];
        }

        // Admin and Profesor see all tabs
        return [
            { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
            { to: '/materials', icon: Package, label: 'Materiales' },
            { to: '/registros', icon: FileText, label: 'Registros' },
            { to: '/reportes', icon: BarChart3, label: 'Reportes' },
            { to: '/alertas', icon: Bell, label: 'Alertas' },
            { to: '/solicitud-material', icon: ShoppingCart, label: 'Solicitar Material' },
        ];
    };

    const navItems = getNavItems();

    return (
        <aside className="w-64 bg-slate-800/50 backdrop-blur border-r border-slate-700 flex flex-col">
            {/* Logo */}
            <div className="p-6 border-b border-slate-700">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
                        <Package className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white">Material</h1>
                        <p className="text-xs text-slate-400">Dashboard</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === '/'}
                        className={({ isActive }: { isActive: boolean }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive
                                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/50'
                                : 'text-slate-400 hover:bg-slate-700 hover:text-white'
                            }`
                        }
                    >
                        <item.icon className="h-5 w-5" />
                        <span className="font-medium">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* User Profile */}
            <div className="p-4 border-t border-slate-700">
                <div className="flex items-center gap-3 px-4 py-3 bg-slate-700/50 rounded-lg mb-2">
                    <div className="h-10 w-10 bg-emerald-600 rounded-full flex items-center justify-center text-white font-bold">
                        {user?.nombre?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{user?.nombre || 'Usuario'}</p>
                        <p className="text-xs text-slate-400 truncate capitalize">{user?.tipo_usuario || 'alumno'}</p>
                    </div>
                </div>

                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                >
                    <LogOut className="h-5 w-5" />
                    <span className="font-medium">Cerrar Sesión</span>
                </button>
            </div>
        </aside>
    );
}

