
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthResponse } from '../types';

const BASE_URL = 'http://localhost:8000';
const API_URL = `${BASE_URL}/api`;

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (formData: FormData) => Promise<void>;
  changePassword: (data: any) => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const processUser = (userData: User): User => {
    let fotoUrl = userData.foto;
    
    let fotoTs = localStorage.getItem('foto_timestamp');
    if (!fotoTs) {
        fotoTs = Date.now().toString();
        localStorage.setItem('foto_timestamp', fotoTs);
    }

    if (fotoUrl) {
       const localUrlRegex = /^http:\/\/(localhost|127\.0\.0\.1)\/(?!:)/;
       if (localUrlRegex.test(fotoUrl)) {
           fotoUrl = fotoUrl.replace(/^(http:\/\/(?:localhost|127\.0\.0\.1))/, '$1:8000');
       }
       else if (!fotoUrl.startsWith('http')) {
          let cleanPath = fotoUrl.startsWith('/') ? fotoUrl.substring(1) : fotoUrl;
          
          if (cleanPath.startsWith('public/')) {
              cleanPath = cleanPath.substring(7);
          }
          const finalPath = cleanPath.startsWith('storage/') ? cleanPath : `storage/${cleanPath}`;
          
          fotoUrl = `${BASE_URL}/${finalPath}`;
       }

       const separator = fotoUrl.includes('?') ? '&' : '?';
       fotoUrl = `${fotoUrl}${separator}t=${fotoTs}`;
    }

    if (!fotoUrl) {
        fotoUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=0ea5e9&color=fff`;
    }

    return {
      ...userData,
      foto: fotoUrl 
    };
  };

  const handleResponseError = async (response: Response, defaultMessage: string) => {
    try {
      const data = await response.json();
      throw new Error(data.message || defaultMessage);
    } catch (e: any) {
      if (e.message && !e.message.includes('JSON') && !e.message.includes('Unexpected token')) {
         throw e;
      }
      throw new Error(`Server Error (${response.status}): ${response.statusText || 'Internal Server Error'}`);
    }
  };

  const handleNetworkError = (err: any, context: string) => {
    console.error(`${context} Error:`, err);
    let message = err.message || 'Terjadi kesalahan.';
    if (message === 'Failed to fetch') {
      message = 'Gagal terhubung ke server. Pastikan backend Laravel berjalan dan CORS diizinkan.';
    }
    setError(message);
    throw new Error(message);
  };

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        try {
          const response = await fetch(`${API_URL}/user`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Accept': 'application/json'
            }
          });

          if (response.ok) {
            const userData = await response.json();
            setUser(processUser(userData));
            localStorage.setItem('current_user_id', userData.id.toString());
          } else {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('current_user_id');
            setUser(null);
          }
        } catch (err) {
          console.error('Auth check failed', err);
          localStorage.removeItem('auth_token');
          localStorage.removeItem('current_user_id');
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        await handleResponseError(response, 'Login gagal. Cek email dan password Anda.');
      }

      const data: AuthResponse = await response.json();
      localStorage.setItem('auth_token', data.access_token);
      localStorage.setItem('current_user_id', data.user.id.toString());
      setUser(processUser(data.user));
    } catch (err: any) {
      handleNetworkError(err, 'Login');
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) {
        await handleResponseError(response, 'Registrasi gagal.');
      }

      const data: AuthResponse = await response.json();
      localStorage.setItem('auth_token', data.access_token);
      localStorage.setItem('current_user_id', data.user.id.toString());
      setUser(processUser(data.user));
    } catch (err: any) {
      handleNetworkError(err, 'Register');
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (formData: FormData) => {
    setIsLoading(true);
    setError(null);
    const token = localStorage.getItem('auth_token');
    try {
        formData.append('_method', 'PUT'); 
        
        const response = await fetch(`${API_URL}/user/profile-information`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
            },
            body: formData
        });

        if (!response.ok) {
            await handleResponseError(response, 'Gagal mengupdate profil.');
        }

        const newTimestamp = Date.now().toString();
        localStorage.setItem('foto_timestamp', newTimestamp); 

        const userResponse = await fetch(`${API_URL}/user`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        if (userResponse.ok) {
            const userData = await userResponse.json();
            setUser(processUser(userData));
        }

    } catch (err: any) {
        handleNetworkError(err, 'Update Profile');
    } finally {
        setIsLoading(false);
    }
  };

  const changePassword = async (data: any) => {
    setIsLoading(true);
    setError(null);
    const token = localStorage.getItem('auth_token');
    try {
        const response = await fetch(`${API_URL}/user/password`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            await handleResponseError(response, 'Gagal mengubah password.');
        }
    } catch (err: any) {
        handleNetworkError(err, 'Change Password');
    } finally {
        setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    const token = localStorage.getItem('auth_token');
    
    try {
      if (token) {
        await fetch(`${API_URL}/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        });
      }
    } catch (err) {
      console.error('Logout error', err);
    } finally {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('current_user_id'); 
      localStorage.removeItem('foto_timestamp');
      setUser(null);
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register, 
      logout,
      updateProfile,
      changePassword, 
      isAuthenticated: !!user,
      isLoading,
      error 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
