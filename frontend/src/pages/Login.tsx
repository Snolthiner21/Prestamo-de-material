import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Package } from 'lucide-react';

type Mode = 'login' | 'register';

export default function Login() {
    const [mode, setMode] = useState<Mode>('login');
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [nombre, setNombre] = useState('');
    const [correo, setCorreo] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const { login: authLogin, register: authRegister } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            if (mode === 'login') {
                await authLogin({ login, password });
                navigate('/');
            } else {
                // Register
                await authRegister({
                    txt_login: login,
                    txt_password: password,
                    txt_nombre: nombre,
                    txt_correo: correo || undefined,
                    txt_tipo_usuario: 'alumno',
                });
                setSuccess('¡Registro exitoso! Redirigiendo...');
                setTimeout(() => {
                    navigate('/');
                }, 1500);
            }
        } catch (err: any) {
            setError(err.message || `Error al ${mode === 'login' ? 'iniciar sesión' : 'registrarse'}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0f172a] px-4">
            <div className="w-full max-w-md space-y-8">
                {/* Logo Icon */}
                <div className="flex justify-center">
                    <div className="h-16 w-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/50">
                        <Package className="h-8 w-8 text-white" />
                    </div>
                </div>

                {/* Card */}
                <div className="bg-slate-800/50 backdrop-blur rounded-xl shadow-2xl border border-slate-700 p-6">
                    {/* Tabs */}
                    <div className="flex mb-6 border-b border-slate-600">
                        <button
                            type="button"
                            className={`flex-1 py-2 text-sm font-medium transition-colors ${mode === 'login'
                                ? 'border-b-2 border-emerald-400 text-white'
                                : 'text-slate-400 hover:text-slate-300'
                                }`}
                            onClick={() => {
                                setMode('login');
                                setError('');
                                setSuccess('');
                            }}
                        >
                            Iniciar sesión
                        </button>
                        <button
                            type="button"
                            className={`flex-1 py-2 text-sm font-medium transition-colors ${mode === 'register'
                                ? 'border-b-2 border-emerald-400 text-white'
                                : 'text-slate-400 hover:text-slate-300'
                                }`}
                            onClick={() => {
                                setMode('register');
                                setError('');
                                setSuccess('');
                            }}
                        >
                            Crear cuenta
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="text-sm text-red-400 bg-red-900/30 border border-red-700 rounded-md px-3 py-2">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="text-sm text-emerald-300 bg-emerald-900/30 border border-emerald-700 rounded-md px-3 py-2">
                                {success}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm text-slate-300 mb-1">
                                Matricula
                            </label>
                            <input
                                type="text"
                                required
                                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-md text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                                value={login}
                                onChange={(e) => setLogin(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        {mode === 'register' && (
                            <>
                                <div>
                                    <label className="block text-sm text-slate-300 mb-1">
                                        Nombre completo
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-md text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                                        value={nombre}
                                        onChange={(e) => setNombre(e.target.value)}
                                        disabled={loading}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-300 mb-1">
                                        Correo
                                    </label>
                                    <input
                                        type="email"
                                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-md text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                                        value={correo}
                                        onChange={(e) => setCorreo(e.target.value)}
                                        disabled={loading}
                                    />
                                </div>
                            </>
                        )}

                        <div>
                            <label className="block text-sm text-slate-300 mb-1">
                                Contraseña
                            </label>
                            <input
                                type="password"
                                required
                                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-md text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full mt-2 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold rounded-md transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading
                                ? 'Procesando...'
                                : mode === 'login'
                                    ? 'Entrar'
                                    : 'Registrarme'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
