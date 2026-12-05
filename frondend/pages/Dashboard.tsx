
import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, Navigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, BookOpen, Settings, Search, 
  Camera, Save, Lock, User as UserIcon, Loader2, 
  Plus, Trash2, Edit, Eye, X, CheckCircle, AlertCircle, RotateCcw, UploadCloud
} from 'lucide-react';
import { 
    fetchMyCourses, 
    resetCourseProgress, 
    dropCourse, 
    adminResetUserCourse, 
    adminDropUserCourse
} from '../services/courseService';
import { Course } from '../types';
import { COURSES } from '../constants'; 

const BASE_URL = 'http://localhost:8000';
const API_URL = `${BASE_URL}/api`;

type Tab = 'overview' | 'courses' | 'users' | 'settings';

interface UserExtended {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'member';
  joinedAt: string;
  foto?: string; 
  progress: {
    courseTitle: string;
    percentage: number;
    lastAccessed: string;
  }[];
  enrolledCoursesRaw?: any[]; 
}

const Dashboard: React.FC = () => {
  const { user, isAuthenticated, updateProfile, changePassword } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  const [allUsers, setAllUsers] = useState<UserExtended[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [retryTrigger, setRetryTrigger] = useState(0); 
  const [userSearch, setUserSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserExtended | null>(null); 
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  const [totalRevenue, setTotalRevenue] = useState(0);

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isSubmittingUser, setIsSubmittingUser] = useState(false);
  const [editingUser, setEditingUser] = useState<UserExtended | null>(null);
  const [userFormData, setUserFormData] = useState({ name: '', email: '', role: 'member', password: '' });
  const [adminFotoFile, setAdminFotoFile] = useState<File | null>(null);
  const [adminFotoPreview, setAdminFotoPreview] = useState<string | null>(null);
  const adminFileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProfileSubmitting, setIsProfileSubmitting] = useState(false);
  const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');

  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const parsePrice = (priceStr: string) => {
    return parseInt(priceStr.replace(/[^0-9]/g, ''), 10) || 0;
  };

  const formatRupiah = (amount: number) => {
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  const calculateTotalRevenue = (usersList: UserExtended[]) => {
    let revenue = 0;
    usersList.forEach(u => {
        const courses = u.enrolledCoursesRaw || [];
        courses.forEach((c: any) => {
            let price = 0;
            if (c.price) {
                price = typeof c.price === 'number' ? c.price : parsePrice(c.price);
            } else {
                const foundCourse = COURSES.find(ref => 
                    ref.id === c.id?.toString() || ref.title === c.title
                );
                if (foundCourse) {
                    price = parsePrice(foundCourse.price);
                }
            }
            revenue += price;
        });
    });
    setTotalRevenue(revenue);
  };

  const calculateMemberOverallProgress = () => {
    if (myCourses.length === 0) return 0;
    const total = myCourses.reduce((acc, course) => acc + (course.progress || 0), 0);
    return Math.round(total / myCourses.length);
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.onerror = null; 
    e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=0ea5e9&color=fff`;
  };

  useEffect(() => {
    const loadCourses = async () => {
        if (!isAuthenticated) return;
        setLoadingCourses(true);
        try {
            const data = await fetchMyCourses();
            setMyCourses(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingCourses(false);
        }
    };
    if (activeTab === 'overview' || activeTab === 'courses') {
        loadCourses();
    }
  }, [isAuthenticated, activeTab]);

  useEffect(() => {
    const fetchUsers = async () => {
      if (!isAuthenticated || user?.role !== 'admin') return;
      setIsLoadingUsers(true);

      try {
        const token = localStorage.getItem('auth_token');
        const response = await fetch(`${API_URL}/users`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        });

        if (!response.ok) throw new Error(`Server Error: ${response.status}`);

        const jsonResponse = await response.json();
        const dataList = Array.isArray(jsonResponse) ? jsonResponse : (jsonResponse.data || []);
        
        const mappedUsers: UserExtended[] = dataList.map((u: any) => {
             let fotoUrl = u.foto; 
             if (fotoUrl && !fotoUrl.startsWith('http')) {
                 const cleanPath = fotoUrl.startsWith('/') ? fotoUrl.substring(1) : fotoUrl;
                 fotoUrl = `${BASE_URL}/storage/${cleanPath}`;
             }

             let rawCourses = u.courses || u.enrolled_courses || u.enrolledCourses || u.classes || []; 
             
             let userProgress: {courseTitle: string; percentage: number; lastAccessed: string}[] = [];
             
             if (Array.isArray(rawCourses) && rawCourses.length > 0) {
                userProgress = rawCourses.map((course: any) => {
                    let percentage = 0;
                    let lastAccessed = '-';

                    const safeNum = (val: any) => {
                        const n = parseFloat(val);
                        return isNaN(n) ? 0 : n;
                    };

                    let completedCount = 0;
                    if (Array.isArray(course.completed_lessons)) {
                        completedCount = course.completed_lessons.length;
                    } else {
                        completedCount = safeNum(course.completed_lessons_count) || safeNum(course.completed_lessons);
                    }

                    const totalCount = safeNum(course.lessons_count) || safeNum(course.total_lessons);
                    
                    if (totalCount > 0) {
                        percentage = (completedCount / totalCount) * 100;
                    } else if (course.progress !== undefined && course.progress !== null) {
                         percentage = safeNum(course.progress);
                    } else if (course.progress_percentage !== undefined) {
                         percentage = safeNum(course.progress_percentage);
                    } else if (course.pivot) {
                        const p = course.pivot;
                        if (p.progress != null) percentage = safeNum(p.progress);
                        else if (p.progress_percent != null) percentage = safeNum(p.progress_percent);
                    }

                    if (course.pivot && course.pivot.updated_at) {
                        lastAccessed = new Date(course.pivot.updated_at).toLocaleDateString('id-ID', {
                            day: 'numeric', month: 'short', year: 'numeric'
                        });
                    } else if (course.updated_at) {
                         lastAccessed = new Date(course.updated_at).toLocaleDateString('id-ID', {
                             day: 'numeric', month: 'short', year: 'numeric'
                         });
                    }
                    
                    return {
                        courseTitle: course.title || 'Unknown Course',
                        percentage: isNaN(percentage) ? 0 : Math.min(100, Math.round(percentage)),
                        lastAccessed: lastAccessed
                    };
                });
             }

             return {
                id: u.id.toString(),
                name: u.name,
                email: u.email,
                role: u.role,
                foto: fotoUrl, 
                joinedAt: u.created_at ? new Date(u.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric', month: 'short', year: 'numeric'
                }) : '-',
                progress: userProgress,
                enrolledCoursesRaw: rawCourses
             };
        });
        
        setAllUsers(mappedUsers);
        calculateTotalRevenue(mappedUsers);

      } catch (error: any) {
        console.error("Fetch Users Error:", error);
        setMessage({ type: 'error', text: 'Gagal memuat data pengguna.' });
      } finally {
        setIsLoadingUsers(false);
      }
    };

    if (isAuthenticated && user?.role === 'admin') {
      fetchUsers();
    }
  }, [isAuthenticated, user, retryTrigger]); 

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin = user.role === 'admin';

  const handleMemberReset = async (course: Course) => {
      if (!window.confirm(`Reset progress "${course.title}"?`)) return;
      try {
          await resetCourseProgress(course.id);
          setMyCourses(prev => prev.map(c => c.id === course.id ? {...c, progress: 0, completedLessons: 0} : c));
          setMessage({ type: 'success', text: 'Kelas berhasil direset.' });
      } catch (error) {
          setMessage({ type: 'error', text: 'Gagal mereset kelas.' });
      }
      setTimeout(() => setMessage(null), 3000);
  };

  const handleMemberDrop = async (course: Course) => {
      if (!window.confirm(`Hapus kelas "${course.title}"?`)) return;
      try {
          await dropCourse(course.id);
          setMyCourses(prev => prev.filter(c => c.id !== course.id));
          setMessage({ type: 'success', text: 'Kelas berhasil dihapus.' });
      } catch (error) {
          setMessage({ type: 'error', text: 'Gagal menghapus kelas.' });
      }
      setTimeout(() => setMessage(null), 3000);
  };

  const handleDeleteUser = async (id: string) => {
    if (!window.confirm('Hapus user dari database?')) return;

    try {
        const token = localStorage.getItem('auth_token');
        const response = await fetch(`${API_URL}/users/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
        });
        if (response.ok) {
            const updatedUsers = allUsers.filter(u => u.id !== id);
            setAllUsers(updatedUsers);
            calculateTotalRevenue(updatedUsers);
            setMessage({ type: 'success', text: 'User berhasil dihapus.' });
        } else {
            throw new Error('Gagal menghapus user');
        }
    } catch (error) {
        setMessage({ type: 'error', text: 'Terjadi kesalahan.' });
    }
    setTimeout(() => setMessage(null), 3000);
  };

  const handleAdminResetUserProgress = async (user: UserExtended, courseTitle: string) => {
      if(!window.confirm(`Reset progress "${courseTitle}" untuk ${user.name}?`)) return;
      
      const courseId = user.enrolledCoursesRaw?.find(c => c.title === courseTitle)?.id;
      if (!courseId) return;

      await adminResetUserCourse(user.id, courseId.toString());
      
      const updatedUser = { ...user };
      updatedUser.progress = updatedUser.progress.map(p => p.courseTitle === courseTitle ? {...p, percentage: 0} : p);
      
      if (selectedUser && selectedUser.id === user.id) {
          setSelectedUser(updatedUser);
      }
      setAllUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));

      setMessage({ type: 'success', text: 'Progress user berhasil direset.' });
      setTimeout(() => setMessage(null), 3000);
  };

  const handleAdminDropUserCourse = async (user: UserExtended, courseTitle: string) => {
      if(!window.confirm(`Hapus kelas "${courseTitle}" dari user ${user.name}?`)) return;

      const courseId = user.enrolledCoursesRaw?.find(c => c.title === courseTitle)?.id;
      if (!courseId) return;

      await adminDropUserCourse(user.id, courseId.toString());

      const updatedUser = { ...user };
      updatedUser.progress = updatedUser.progress.filter(p => p.courseTitle !== courseTitle);
      updatedUser.enrolledCoursesRaw = updatedUser.enrolledCoursesRaw?.filter(c => c.title !== courseTitle);

      if (selectedUser && selectedUser.id === user.id) {
          setSelectedUser(updatedUser);
      }
      setAllUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
      calculateTotalRevenue(allUsers.map(u => u.id === user.id ? updatedUser : u));

      setMessage({ type: 'success', text: 'Kelas user berhasil dihapus.' });
      setTimeout(() => setMessage(null), 3000);
  };

  const handleOpenEdit = (user: UserExtended) => {
      setEditingUser(user);
      setUserFormData({ name: user.name, email: user.email, role: user.role, password: '' });
      setAdminFotoPreview(user.foto || null);
      setAdminFotoFile(null);
      setIsFormModalOpen(true);
  };

  const handleOpenAdd = () => {
      setEditingUser(null);
      setUserFormData({ name: '', email: '', role: 'member', password: '' });
      setAdminFotoPreview(null);
      setAdminFotoFile(null);
      setIsFormModalOpen(true);
  };

  const handleAdminFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAdminFotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setAdminFotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleUserFormSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmittingUser(true);
      const token = localStorage.getItem('auth_token');

      try {
          const formData = new FormData();
          formData.append('name', userFormData.name);
          formData.append('email', userFormData.email);
          formData.append('role', userFormData.role);
          if (userFormData.password) {
            formData.append('password', userFormData.password);
            formData.append('password_confirmation', userFormData.password);
          }
          if (adminFotoFile) {
            formData.append('foto', adminFotoFile);
          }

          let response;
          if (editingUser) {
              formData.append('_method', 'PUT');
              response = await fetch(`${API_URL}/users/${editingUser.id}`, {
                  method: 'POST', 
                  headers: {
                      'Authorization': `Bearer ${token}`,
                      'Accept': 'application/json'
                  },
                  body: formData
              });
          } else {
              response = await fetch(`${API_URL}/users`, {
                  method: 'POST',
                  headers: {
                      'Authorization': `Bearer ${token}`,
                      'Accept': 'application/json'
                  },
                  body: formData
              });
          }

          if (!response.ok) {
             const errorData = await response.json();
             throw new Error(errorData.message || 'Gagal menyimpan user');
          }

          const responseWrapper = await response.json();
          const savedUser = responseWrapper.data || responseWrapper;
          
          let fotoUrl = savedUser.foto;
          if (fotoUrl && !fotoUrl.startsWith('http')) {
               const cleanPath = fotoUrl.startsWith('/') ? fotoUrl.substring(1) : fotoUrl;
               fotoUrl = `${BASE_URL}/storage/${cleanPath}`;
          }

          const formattedUser: UserExtended = {
              id: savedUser.id.toString(),
              name: savedUser.name,
              email: savedUser.email,
              role: savedUser.role,
              joinedAt: savedUser.created_at ? new Date(savedUser.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Hari ini',
              foto: fotoUrl,
              progress: editingUser ? editingUser.progress : [],
              enrolledCoursesRaw: editingUser ? editingUser.enrolledCoursesRaw : []
          };

          if (editingUser) {
              setAllUsers(prev => prev.map(u => u.id === editingUser.id ? formattedUser : u));
              setMessage({ type: 'success', text: 'Data user diperbarui.' });
          } else {
              setAllUsers(prev => [...prev, formattedUser]);
              setMessage({ type: 'success', text: 'User baru berhasil ditambahkan.' });
          }
          setIsFormModalOpen(false);
      } catch (error: any) {
          setMessage({ type: 'error', text: error.message || 'Terjadi kesalahan.' });
      } finally {
          setIsSubmittingUser(false);
          setTimeout(() => setMessage(null), 3000);
      }
  };

  const handleViewDetail = (user: UserExtended) => {
      setSelectedUser(user);
      setIsDetailModalOpen(true);
  };

  const filteredUsers = allUsers.filter(u => 
      u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFotoFile(file); 
      const reader = new FileReader();
      reader.onloadend = () => setFotoPreview(reader.result as string); 
      reader.readAsDataURL(file);
    }/*  */
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProfileSubmitting(true);
    
    setMessage(null);
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    if (fotoFile) formData.append('foto', fotoFile); 

    try {
        await updateProfile(formData);
        setMessage({ type: 'success', text: 'Profil berhasil diperbarui!' });
        setFotoFile(null); 
        if (fileInputRef.current) fileInputRef.current.value = '';
        setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
        setMessage({ type: 'error', text: err.message || 'Gagal memperbarui profil' });
    } finally {
        setIsProfileSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPasswordSubmitting(true);

    setMessage(null);
    if (password !== passwordConfirmation) {
        setMessage({ type: 'error', text: 'Konfirmasi password tidak cocok.' });
        setIsPasswordSubmitting(false);
        return;
    }
    try {
        await changePassword({ current_password: currentPassword, password: password, password_confirmation: passwordConfirmation });
        setMessage({ type: 'success', text: 'Password berhasil diubah!' });
        setCurrentPassword(''); setPassword(''); setPasswordConfirmation('');
        setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
        setMessage({ type: 'error', text: err.message || 'Gagal mengubah password' });
    } finally {
        setIsPasswordSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              {isAdmin ? 'Admin Dashboard' : 'Member Area'}
            </h1>
            <div className="flex items-center space-x-4">
               <div className="flex items-center space-x-3 pl-4 border-l border-slate-200">
                <img src={user.foto} alt={user.name} className="w-10 h-10 rounded-full border border-slate-200 object-cover" onError={handleImageError} />
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                  <p className="text-xs text-slate-500 capitalize">{user.role}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="w-full md:w-64 space-y-2">
            <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${activeTab === 'overview' ? 'bg-brand-blue text-white shadow-md' : 'text-slate-600 hover:bg-white'}`}>
              <LayoutDashboard size={20} /> <span>Overview</span>
            </button>
            <button onClick={() => setActiveTab('courses')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${activeTab === 'courses' ? 'bg-brand-blue text-white shadow-md' : 'text-slate-600 hover:bg-white'}`}>
              <BookOpen size={20} /> <span>{isAdmin ? 'Manage Courses' : 'My Courses'}</span>
            </button>
            {isAdmin && (
              <button onClick={() => setActiveTab('users')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${activeTab === 'users' ? 'bg-brand-blue text-white shadow-md' : 'text-slate-600 hover:bg-white'}`}>
                <Users size={20} /> <span>Users</span>
              </button>
            )}
            <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${activeTab === 'settings' ? 'bg-brand-blue text-white shadow-md' : 'text-slate-600 hover:bg-white'}`}>
              <Settings size={20} /> <span>Settings</span>
            </button>
          </div>

          <div className="flex-1">
            {message && (
                <div className={`mb-6 p-4 rounded-lg flex items-center space-x-2 animate-fade-in ${message.type === 'success' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
                    {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                    <span>{message.text}</span>
                </div>
            )}

            {activeTab === 'overview' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <p className="text-sm text-slate-500 mb-1">{isAdmin ? 'Total User' : 'Kelas Diikuti'}</p>
                    <h3 className="text-3xl font-bold text-slate-800">{isAdmin ? allUsers.length : myCourses.length}</h3>
                  </div>
                   <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <p className="text-sm text-slate-500 mb-1">{isAdmin ? 'Total Pendapatan Bootcamp' : 'Sertifikat'}</p>
                    <h3 className="text-3xl font-bold text-slate-800">{isAdmin ? formatRupiah(totalRevenue) : '0'}</h3>
                  </div>
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <p className="text-sm text-slate-500 mb-1">{isAdmin ? 'Active Students' : 'Total Progress'}</p>
                    <h3 className="text-3xl font-bold text-slate-800">{isAdmin ? allUsers.filter(u=>u.progress.length>0).length : `${calculateMemberOverallProgress()}%`}</h3>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'users' && isAdmin && (
                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <h2 className="text-xl font-bold text-slate-800">Manajemen Pengguna</h2>
                        <button onClick={handleOpenAdd} className="flex items-center space-x-2 bg-brand-blue text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition shadow-sm">
                            <Plus size={18} /> <span>Tambah User</span>
                        </button>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                            <div className="relative max-w-md">
                                <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                                <input type="text" placeholder="Cari user..." value={userSearch} onChange={(e) => setUserSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-blue/50 text-sm" />
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">User Info</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Role</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Join Date</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {isLoadingUsers ? (
                                        <tr><td colSpan={4} className="px-6 py-10 text-center"><Loader2 className="animate-spin inline mr-2" /> Memuat...</td></tr>
                                    ) : filteredUsers.length > 0 ? (
                                        filteredUsers.map((user) => (
                                            <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="flex-shrink-0 h-10 w-10">
                                                             <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold overflow-hidden">
                                                                {user.foto ? <img src={user.foto} className="w-full h-full object-cover" alt="" /> : user.name.charAt(0)}
                                                            </div>
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-slate-900">{user.name}</div>
                                                            <div className="text-sm text-slate-500">{user.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'admin' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-800'}`}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{user.joinedAt}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <div className="flex justify-end space-x-2">
                                                        <button onClick={() => handleViewDetail(user)} className="text-brand-blue p-1 hover:bg-blue-50 rounded"><Eye size={18} /></button>
                                                        <button onClick={() => handleOpenEdit(user)} className="text-amber-500 p-1 hover:bg-amber-50 rounded"><Edit size={18} /></button>
                                                        <button onClick={() => handleDeleteUser(user.id)} className="text-red-500 p-1 hover:bg-red-50 rounded"><Trash2 size={18} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                                            User tidak ditemukan.
                                        </td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
            
            {activeTab === 'courses' && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                 <h2 className="text-xl font-bold text-slate-800 mb-6">{isAdmin ? 'Manajemen Kelas' : 'Kelas Saya'}</h2>
                 {myCourses.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {myCourses.map(course => (
                              <div key={course.id} className="border border-slate-200 rounded-lg p-6 flex flex-col h-full hover:shadow-md transition-shadow">
                                  <div className="flex justify-between items-start mb-2">
                                      <div>
                                          <h3 className="font-bold text-slate-800 line-clamp-1">{course.title}</h3>
                                          <p className="text-xs text-slate-500">{course.category}</p>
                                      </div>
                                      <div className="flex space-x-1">
                                          <button 
                                            onClick={() => handleMemberReset(course)}
                                            className="p-1.5 text-slate-400 hover:text-brand-blue hover:bg-blue-50 rounded-lg transition-colors" 
                                            title="Ulangi dari Awal (Reset)"
                                          >
                                              <RotateCcw size={16} />
                                          </button>
                                          <button 
                                            onClick={() => handleMemberDrop(course)}
                                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" 
                                            title="Hapus Kelas"
                                          >
                                              <Trash2 size={16} />
                                          </button>
                                      </div>
                                  </div>
                                  
                                  <div className="mt-auto pt-4">
                                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                                          <span>Progress</span>
                                          <span>{course.progress || 0}%</span>
                                      </div>
                                      <div className="w-full bg-slate-100 h-2 rounded-full mb-4 overflow-hidden">
                                          <div className="bg-brand-blue h-2 rounded-full transition-all duration-500" style={{width: `${course.progress || 0}%`}}></div>
                                      </div>
                                      <Link to={`/learn/${course.id}`} className="block w-full text-center py-2 bg-slate-900 text-white text-sm font-bold rounded-lg hover:bg-slate-800 transition">
                                          Lanjut Belajar
                                      </Link>
                                  </div>
                              </div>
                          ))}
                      </div>
                 ) : (
                    <div className="text-center py-10 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                        <BookOpen className="mx-auto text-slate-300 mb-2" size={48} />
                        <p className="text-slate-500">Belum ada kelas yang diikuti.</p>
                        <Link to="/bootcamp" className="text-brand-blue text-sm font-bold hover:underline mt-2 inline-block">Cari Kelas Baru</Link>
                    </div>
                 )}
              </div>
            )}

            {activeTab === 'settings' && (
                 <div className="space-y-6 animate-fade-in">
                    <div className="p-6 bg-white rounded-xl border border-slate-100 shadow-sm">
                        <h2 className="text-xl font-bold mb-6 text-slate-800 border-b border-slate-100 pb-4">Edit Profil</h2>
                        <form onSubmit={handleProfileSubmit} className="space-y-6">
                            
                            <div className="flex items-center space-x-6">
                                <div className="relative group">
                                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-slate-100 group-hover:border-brand-blue/30 transition-all">
                                        <img 
                                            key={user.foto} 
                                            src={fotoPreview || user.foto || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}`} 
                                            alt="Profile Preview" 
                                            className="w-full h-full object-cover"
                                            onError={handleImageError}
                                        />
                                    </div>
                                    <button 
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute bottom-0 right-0 bg-brand-blue text-white p-2 rounded-full shadow-lg hover:bg-blue-600 transition-transform hover:scale-105"
                                        title="Ganti Foto"
                                    >
                                        <Camera size={16} />
                                    </button>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={handleFotoChange}
                                    />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800">Foto Profil</h3>
                                    <p className="text-sm text-slate-500 mb-2">Format: JPG, PNG. Maks 2MB.</p>
                                    <button 
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="text-sm font-medium text-brand-blue hover:underline flex items-center"
                                    >
                                        <UploadCloud size={14} className="mr-1"/> Upload Foto Baru
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
                                    <input 
                                        type="text" 
                                        value={name} 
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none transition" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                                    <input 
                                        type="email" 
                                        value={email} 
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none transition" 
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end pt-2">
                                <button 
                                    type="submit" 
                                    disabled={isProfileSubmitting}
                                    className="flex items-center space-x-2 bg-slate-900 text-white px-6 py-2.5 rounded-lg hover:bg-slate-800 transition disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isProfileSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                    <span>Simpan Perubahan</span>
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="p-6 bg-white rounded-xl border border-slate-100 shadow-sm">
                        <h2 className="text-xl font-bold mb-6 text-slate-800 border-b border-slate-100 pb-4">Ganti Password</h2>
                        <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-2xl">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Password Saat Ini</label>
                                <div className="relative">
                                    <Lock size={16} className="absolute left-3 top-3 text-slate-400" />
                                    <input 
                                        type="password" 
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none transition" 
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Password Baru</label>
                                    <div className="relative">
                                        <Lock size={16} className="absolute left-3 top-3 text-slate-400" />
                                        <input 
                                            type="password" 
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none transition" 
                                            placeholder="••••••••"
                                            required
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Konfirmasi Password Baru</label>
                                    <div className="relative">
                                        <Lock size={16} className="absolute left-3 top-3 text-slate-400" />
                                        <input 
                                            type="password" 
                                            value={passwordConfirmation}
                                            onChange={(e) => setPasswordConfirmation(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none transition" 
                                            placeholder="••••••••"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                             <div className="flex justify-end pt-2">
                                <button 
                                    type="submit" 
                                    disabled={isPasswordSubmitting}
                                    className="flex items-center space-x-2 bg-brand-orange text-white px-6 py-2.5 rounded-lg hover:bg-orange-600 transition disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isPasswordSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                    <span>Update Password</span>
                                </button>
                            </div>
                        </form>
                    </div>
                 </div>
            )}
          </div>
        </div>
      </div>
      
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
             <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                 <h3 className="font-bold text-slate-800">{editingUser ? 'Edit User' : 'Tambah User'}</h3>
                 <button onClick={() => setIsFormModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
             </div>
             <form onSubmit={handleUserFormSubmit} className="p-6 space-y-4">
                 <div className="flex justify-center mb-4">
                     <div className="relative group cursor-pointer" onClick={() => adminFileInputRef.current?.click()}>
                         <div className="w-20 h-20 rounded-full bg-slate-100 border-2 border-slate-200 overflow-hidden flex items-center justify-center">
                             {adminFotoPreview ? (
                                <img src={adminFotoPreview} alt="Preview" className="w-full h-full object-cover" />
                             ) : (
                                <UserIcon className="text-slate-400" size={32} />
                             )}
                         </div>
                         <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                             <Camera className="text-white" size={20} />
                         </div>
                         <input 
                            type="file" 
                            ref={adminFileInputRef} 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleAdminFotoChange}
                         />
                     </div>
                 </div>

                 <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
                     <input type="text" required value={userFormData.name} onChange={e => setUserFormData({...userFormData, name: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none" placeholder="Nama User"/>
                 </div>
                 <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                     <input type="email" required value={userFormData.email} onChange={e => setUserFormData({...userFormData, email: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none" placeholder="email@example.com"/>
                 </div>
                 <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                     <select value={userFormData.role} onChange={e => setUserFormData({...userFormData, role: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none">
                         <option value="member">Member</option>
                         <option value="admin">Admin</option>
                     </select>
                 </div>
                 <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Password {editingUser && <span className="text-xs font-normal text-slate-400">(Kosongkan jika tidak diubah)</span>}</label>
                     <input type="password" value={userFormData.password} onChange={e => setUserFormData({...userFormData, password: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none" placeholder="••••••••" required={!editingUser}/>
                 </div>
                 <div className="pt-2 flex space-x-3">
                     <button type="button" onClick={() => setIsFormModalOpen(false)} className="flex-1 py-2 border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-50 font-medium">Batal</button>
                     <button type="submit" disabled={isSubmittingUser} className="flex-1 py-2 bg-brand-blue text-white rounded-lg hover:bg-blue-600 font-bold shadow-md disabled:opacity-70 flex justify-center items-center">
                         {isSubmittingUser ? <Loader2 className="animate-spin" size={18}/> : 'Simpan'}
                     </button>
                 </div>
             </form>
          </div>
        </div>
      )}

      {isDetailModalOpen && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
                <div className="relative h-24 bg-gradient-to-r from-brand-blue to-cyan-500">
                    <button onClick={() => setIsDetailModalOpen(false)} className="absolute top-4 right-4 text-white/80 hover:text-white"><X size={24}/></button>
                    <div className="absolute -bottom-10 left-6 p-1 bg-white rounded-full">
                         <img src={selectedUser.foto || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedUser.name)}`} className="w-20 h-20 rounded-full object-cover" alt={selectedUser.name}/>
                    </div>
                </div>
                <div className="pt-12 px-6 pb-6">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-xl font-bold text-slate-900">{selectedUser.name}</h3>
                            <p className="text-slate-500">{selectedUser.email}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${selectedUser.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                            {selectedUser.role}
                        </span>
                    </div>
                    
                    <h4 className="font-bold text-slate-800 mb-3 flex items-center"><BookOpen size={16} className="mr-2 text-brand-orange"/> Progress Belajar</h4>
                    <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                        {selectedUser.progress.length > 0 ? (
                            selectedUser.progress.map((prog, idx) => (
                                <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    <div className="flex justify-between items-center mb-1">
                                        <div className="text-sm font-medium text-slate-700 truncate max-w-[180px]">{prog.courseTitle}</div>
                                        <div className="flex items-center space-x-2">
                                            <span className="text-brand-blue text-xs font-bold mr-1">{prog.percentage.toFixed(0)}%</span>
                                            <button 
                                                onClick={() => handleAdminResetUserProgress(selectedUser, prog.courseTitle)}
                                                className="text-slate-400 hover:text-brand-blue" 
                                                title="Reset Progress User Ini"
                                            >
                                                <RotateCcw size={14} />
                                            </button>
                                            <button 
                                                onClick={() => handleAdminDropUserCourse(selectedUser, prog.courseTitle)}
                                                className="text-slate-400 hover:text-red-500" 
                                                title="Hapus Kelas User Ini"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-200 h-1.5 rounded-full mb-2">
                                        <div className="bg-brand-blue h-1.5 rounded-full transition-all duration-300" style={{width: `${prog.percentage}%`}}></div>
                                    </div>
                                    <div className="text-xs text-slate-400 text-right">Terakhir akses: {prog.lastAccessed}</div>
                                </div>
                            ))
                        ) : (
                            <p className="text-slate-400 text-sm italic">Belum ada kelas yang diikuti.</p>
                        )}
                    </div>
                    <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs text-slate-400">
                        Bergabung sejak {selectedUser.joinedAt}
                    </div>
                </div>
            </div>
          </div>
      )}
    </div>
  );
};

export default Dashboard;
