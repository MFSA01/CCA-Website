import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, ArrowLeft, AlertCircle } from 'lucide-react';

type AuthMode = 'login' | 'register' | 'forgot';

const Login: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  
  const { login, register, isLoading, error: authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Clear history and prevent caching
  React.useEffect(() => {
    // Clear any authentication state from history
    window.history.replaceState(null, '', window.location.href);
    
    // Prevent browser from caching this page
    window.onbeforeunload = () => {
      window.history.replaceState(null, '', window.location.href);
    };

    return () => {
      window.onbeforeunload = null;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const destination = location.state?.from || '/dashboard';

    try {
      if (mode === 'login') {
        await login(email, password);
        // Replace history to prevent going back to login page
        navigate(destination, { replace: true });
      } else if (mode === 'register') {
        await register(name, email, password);
        // Replace history to prevent going back to login page
        navigate(destination, { replace: true });
      } else {
        alert('Instruksi reset password telah dikirim ke email Anda (Demo).');
        setMode('login');
      }
    } catch (err: any) {
      setFormError(err.message || 'Terjadi kesalahan.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-slate-900 px-8 py-6 text-center relative">
            <button 
                onClick={() => navigate('/')}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
            >
                <ArrowLeft size={20} />
            </button>
          <div className="inline-block p-3 rounded-full bg-brand-blue/20 mb-2">
            {/* <div className="w-10 h-10 bg-gradient-to-br from-brand-blue to-brand-orange rounded-lg flex items-center justify-center text-white font-bold text-xl">
              C
            </div> */}
            <img src="img/icon.png" alt="logo-cca" className="h-8 w-auto"/>
          </div>
          <h2 className="text-2xl font-bold text-white">
            {mode === 'login' && 'Selamat Datang Kembali'}
            {mode === 'register' && 'Buat Akun Baru'}
            {mode === 'forgot' && 'Reset Password'}
          </h2>
          <p className="text-slate-400 text-sm mt-2">
            {mode === 'login' && 'Masuk untuk mengakses kelas dan layanan.'}
            {mode === 'register' && 'Bergabunglah dengan komunitas CCA hari ini.'}
            {mode === 'forgot' && 'Masukkan email untuk mereset kata sandi.'}
          </p>
        </div>

        <div className="p-8">
          {(formError || authError) && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2 text-red-600 text-sm">
              <AlertCircle size={16} />
              <span>{formError || authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User size={18} className="text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-transparent transition"
                    placeholder="John Doe"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail size={18} className="text-slate-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-transparent transition"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock size={18} className="text-slate-400" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-transparent transition"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-sm font-medium text-brand-blue hover:text-blue-600"
                >
                  Lupa Password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 px-4 bg-brand-orange hover:bg-orange-600 text-white font-bold rounded-lg shadow-md transition transform hover:scale-[1.02] flex justify-center items-center ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                mode === 'login' ? 'Masuk' : mode === 'register' ? 'Daftar Sekarang' : 'Kirim Reset Link'
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-slate-600">
            {mode === 'login' ? (
              <>
                Belum punya akun?{' '}
                <button onClick={() => setMode('register')} className="font-bold text-brand-blue hover:underline">
                  Daftar di sini
                </button>
              </>
            ) : (
              <>
                Sudah punya akun?{' '}
                <button onClick={() => setMode('login')} className="font-bold text-brand-blue hover:underline">
                  Masuk di sini
                </button>
              </>
            )}
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default Login;