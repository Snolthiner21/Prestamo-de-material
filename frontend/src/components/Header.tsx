import { useState, useEffect } from 'react';
import { Bell, Search } from 'lucide-react';
import api from '../services/api';
import { ApiResponse } from '../types';

export default function Header() {
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        fetchUnreadCount();
    }, []);

    const fetchUnreadCount = async () => {
        try {
            const response = await api.get<ApiResponse<{ count: number }>>('/alertas/unread-count');
            if (response.data.success && response.data.data) {
                setUnreadCount(response.data.data.count);
            }
        } catch (error) {
            console.error('Error fetching unread count:', error);
        }
    };

    return (
        <header className="h-16 bg-dark-800 border-b border-dark-700 flex items-center justify-between px-6">
            {/* Search */}
            <div className="flex-1 max-w-xl">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-dark-400" />
                    <input
                        type="text"
                        placeholder="Buscar materiales, registros..."
                        className="w-full pl-10 pr-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-dark-100 placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Notifications */}
            <div className="flex items-center gap-4">
                <button className="relative p-2 text-dark-400 hover:text-white hover:bg-dark-700 rounded-lg transition-all">
                    <Bell className="h-6 w-6" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </button>
            </div>
        </header>
    );
}
