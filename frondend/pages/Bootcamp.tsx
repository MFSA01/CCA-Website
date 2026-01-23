
import React, { useState, useEffect } from 'react';
import RevealOnScroll from '../components/RevealOnScroll';
import { useAuth } from '../context/AuthContext';
import { Course } from '../types';
import { Calendar, Clock, Award, Check, X, CreditCard, Wallet, QrCode, Loader2, CheckCircle2, Copy, ArrowRight, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { enrollCourse, fetchPublicCourses } from '../services/courseService';

type PaymentMethod = 'qris' | 'bank_transfer' | 'ewallet';

const Bootcamp: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [step, setStep] = useState<'register' | 'payment' | 'success'>('register');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    referral: ''
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const data = await fetchPublicCourses();
        setCourses(data);
      } catch (error) {
        console.error("Failed to load courses", error);
      } finally {
        setLoadingCourses(false);
      }
    };
    loadCourses();
  }, []);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name,
        email: user.email
      }));
    }
  }, [user]);

  const handleOpenModal = (course: Course) => {
    if (!user) {
        navigate('/login', { state: { from: '/bootcamp' } });
        return;
    }

    setSelectedCourse(course);
    setStep('register');
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCourse(null);
    setIsProcessing(false);
    setErrorMessage(null);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('payment');
  };

  const handlePaymentSubmit = async () => {
    if (!selectedCourse) return;
    
    setIsProcessing(true);
    setErrorMessage(null);

    try {
        await new Promise(resolve => setTimeout(resolve, 2000));

        await enrollCourse(selectedCourse.id);
        
        setStep('success');
    } catch (error: any) {
        console.error(error);
        setErrorMessage(error.message || "Gagal memproses pendaftaran. Silakan coba lagi.");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="relative bg-slate-900 py-24 px-4 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="relative z-10">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
            <span className="text-brand-blue">Bootcamp</span> & <span className="text-brand-orange">Academy</span>
          </h1>
          <p className="text-white/90 max-w-2xl mx-auto text-lg">
            Investasikan masa depan Anda dengan skill yang paling dicari industri saat ini.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {loadingCourses ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 size={40} className="animate-spin text-brand-blue" />
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {courses.map((course, index) => (
              <RevealOnScroll key={course.id} delay={index * 100} animation="fade-up">
                <div className="bg-white rounded-2xl overflow-hidden shadow-lg border border-slate-100 flex flex-col h-full hover:shadow-2xl transition-all duration-300">
                  <div className="relative">
                    <img src={course.image} alt={course.title} className="w-full h-56 object-cover" />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-slate-900 shadow-sm">
                      {course.category}
                    </div>
                  </div>
                  
                  <div className="p-8 flex-grow flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        course.level === 'Beginner' ? 'bg-green-100 text-green-700' :
                        course.level === 'Intermediate' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {course.level}
                      </span>
                      <div className="flex items-center text-slate-500 text-sm">
                        <Clock size={14} className="mr-1" />
                        {course.duration}
                      </div>
                    </div>

                    <h3 className="text-2xl font-bold text-slate-900 mb-3">{course.title}</h3>
                    <p className="text-slate-600 mb-6 flex-grow line-clamp-3">{course.description}</p>

                    <div className="space-y-3 mb-8">
                      <div className="flex items-center text-sm text-slate-600">
                        <Calendar size={16} className="mr-2 text-brand-orange" />
                        <span>Open Batch: Daftar Sekarang</span>
                      </div>
                      <div className="flex items-center text-sm text-slate-600">
                        <Award size={16} className="mr-2 text-brand-orange" />
                        <span>Sertifikat Kompetensi</span>
                      </div>
                    </div>

                    <div className="mt-auto pt-6 border-t border-slate-100">
                      <div className="flex justify-between items-end mb-4">
                        <span className="text-sm text-slate-500">Total Investasi</span>
                        <span className="text-2xl font-bold text-brand-blue">{course.price}</span>
                      </div>
                      <button 
                        onClick={() => handleOpenModal(course)}
                        className="w-full py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-brand-orange transition duration-300"
                      >
                        Daftar Bootcamp
                      </button>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-slate-500">
            <p>Belum ada kelas yang tersedia saat ini.</p>
          </div>
        )}

        <div className="mt-24">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Kenapa Belajar di CCA?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {[
              "Kurikulum berbasis industri terkini",
              "Mentor praktisi berpengalaman",
              "Portfolio project nyata",
              "Bantuan penyaluran kerja",
              "Akses materi seumur hidup",
              "Komunitas alumni yang solid"
            ].map((feature, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 bg-white rounded-lg shadow-sm">
                <div className="bg-brand-blue/10 p-2 rounded-full">
                  <Check size={20} className="text-brand-blue" />
                </div>
                <span className="font-medium text-slate-800">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isModalOpen && selectedCourse && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  {step === 'register' && 'Form Pendaftaran'}
                  {step === 'payment' && 'Pembayaran'}
                  {step === 'success' && 'Berhasil'}
                </h3>
                <p className="text-xs text-slate-500">{selectedCourse.title}</p>
              </div>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              
              {errorMessage && (
                  <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2">
                      <AlertCircle size={16} />
                      {errorMessage}
                  </div>
              )}

              {step === 'register' && (
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
                    <input 
                      type="text" 
                      required
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Masukkan nama sesuai KTP"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                    <input 
                      type="email" 
                      required
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="email@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nomor WhatsApp</label>
                    <input 
                      type="tel" 
                      required
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="0812xxxx"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Kode Referral (Opsional)</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none"
                      value={formData.referral}
                      onChange={(e) => setFormData({...formData, referral: e.target.value})}
                      placeholder="CONTOH: CCA2024"
                    />
                  </div>

                  <div className="pt-4">
                    <button 
                      type="submit"
                      className="w-full py-3 bg-brand-blue text-white font-bold rounded-lg hover:bg-blue-600 transition shadow-lg shadow-blue-200 flex items-center justify-center space-x-2"
                    >
                      <span>Lanjut ke Pembayaran</span>
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </form>
              )}

              {step === 'payment' && (
                <div className="space-y-6">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div className="flex justify-between text-sm text-slate-500 mb-2">
                      <span>Item</span>
                      <span>Harga</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-900 text-lg border-b border-slate-200 pb-2 mb-2">
                      <span>{selectedCourse.title}</span>
                      <span>{selectedCourse.price}</span>
                    </div>
                     <div className="flex justify-between text-sm text-brand-orange">
                      <span>Biaya Admin</span>
                      <span>Rp 5.000</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-800 mb-3">Pilih Metode Pembayaran</h4>
                    <div className="space-y-3">
                      
                      <label className={`flex items-start p-4 border rounded-xl cursor-pointer transition ${paymentMethod === 'qris' ? 'border-brand-blue bg-blue-50/50 ring-1 ring-brand-blue' : 'border-slate-200 hover:border-slate-300'}`}>
                        <input 
                          type="radio" 
                          name="payment" 
                          className="mt-1 mr-3" 
                          checked={paymentMethod === 'qris'} 
                          onChange={() => setPaymentMethod('qris')}
                        />
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <QrCode size={20} className="text-slate-700" />
                            <span className="font-bold text-slate-900">QRIS</span>
                          </div>
                          <p className="text-xs text-slate-500 mb-2">Scan QR code menggunakan GoPay, OVO, Dana, atau Mobile Banking.</p>
                          {paymentMethod === 'qris' && (
                            <div className="mt-3 bg-white p-4 rounded-lg border border-slate-200 flex flex-col items-center">
                              <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=CCA-BOOTCAMP-PAYMENT" alt="QRIS Code" className="w-32 h-32 mb-2" />
                              <span className="text-xs font-mono text-slate-500">NMID: ID10200300400</span>
                            </div>
                          )}
                        </div>
                      </label>

                      <label className={`flex items-start p-4 border rounded-xl cursor-pointer transition ${paymentMethod === 'bank_transfer' ? 'border-brand-blue bg-blue-50/50 ring-1 ring-brand-blue' : 'border-slate-200 hover:border-slate-300'}`}>
                        <input 
                          type="radio" 
                          name="payment" 
                          className="mt-1 mr-3" 
                          checked={paymentMethod === 'bank_transfer'} 
                          onChange={() => setPaymentMethod('bank_transfer')}
                        />
                        <div className="flex-1">
                           <div className="flex items-center space-x-2 mb-1">
                            <CreditCard size={20} className="text-slate-700" />
                            <span className="font-bold text-slate-900">Transfer Bank</span>
                          </div>
                          <p className="text-xs text-slate-500">BCA, Mandiri, BNI, BRI (Dicek Otomatis)</p>
                          {paymentMethod === 'bank_transfer' && (
                             <div className="mt-3 bg-white p-3 rounded-lg border border-slate-200 space-y-2">
                                <div className="flex justify-between items-center">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white text-[10px] font-bold">BCA</div>
                                    <span className="font-mono text-sm">8210-999-888</span>
                                  </div>
                                  <button className="text-xs text-brand-blue flex items-center hover:underline"><Copy size={12} className="mr-1"/> Salin</button>
                                </div>
                                <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-8 h-8 bg-yellow-400 rounded flex items-center justify-center text-blue-900 text-[8px] font-bold">MANDIRI</div>
                                    <span className="font-mono text-sm">123-00-99887766</span>
                                  </div>
                                  <button className="text-xs text-brand-blue flex items-center hover:underline"><Copy size={12} className="mr-1"/> Salin</button>
                                </div>
                             </div>
                          )}
                        </div>
                      </label>

                      <label className={`flex items-start p-4 border rounded-xl cursor-pointer transition ${paymentMethod === 'ewallet' ? 'border-brand-blue bg-blue-50/50 ring-1 ring-brand-blue' : 'border-slate-200 hover:border-slate-300'}`}>
                        <input 
                          type="radio" 
                          name="payment" 
                          className="mt-1 mr-3" 
                          checked={paymentMethod === 'ewallet'} 
                          onChange={() => setPaymentMethod('ewallet')}
                        />
                        <div className="flex-1">
                           <div className="flex items-center space-x-2 mb-1">
                            <Wallet size={20} className="text-slate-700" />
                            <span className="font-bold text-slate-900">E-Wallet</span>
                          </div>
                          <p className="text-xs text-slate-500">GoPay, OVO, ShopeePay (Link Aja)</p>
                          {paymentMethod === 'ewallet' && (
                             <div className="mt-3 flex space-x-2">
                                <div className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-600">Gopay</div>
                                <div className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-purple-600">OVO</div>
                                <div className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-orange-500">Shopee</div>
                             </div>
                          )}
                        </div>
                      </label>

                    </div>
                  </div>

                  <div className="pt-2">
                    <button 
                      onClick={handlePaymentSubmit}
                      disabled={isProcessing}
                      className="w-full py-3 bg-brand-orange text-white font-bold rounded-lg hover:bg-orange-600 transition shadow-lg shadow-orange-200 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 size={20} className="animate-spin" />
                          <span>Memproses Transaksi...</span>
                        </>
                      ) : (
                        <>
                          <span>Bayar Sekarang</span>
                          <span className="text-sm font-normal opacity-90 ml-1">({selectedCourse.price})</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {step === 'success' && (
                <div className="text-center py-8 animate-fade-up">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 size={40} className="text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Pembayaran Berhasil!</h3>
                  <p className="text-slate-600 mb-8 max-w-xs mx-auto">
                    Selamat! Anda telah terdaftar di <strong>{selectedCourse.title}</strong>. Silakan cek Dashboard untuk mulai belajar.
                  </p>
                  <div className="space-y-3">
                    <button 
                      onClick={() => navigate('/dashboard')}
                      className="w-full py-3 bg-brand-blue text-white font-bold rounded-lg hover:bg-blue-600 transition shadow-lg"
                    >
                      Buka Dashboard
                    </button>
                    <button 
                       onClick={handleCloseModal}
                       className="block w-full text-sm text-slate-500 hover:text-brand-blue hover:underline py-2"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              )}

            </div>
            
            <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 text-center">
               <div className="flex justify-center items-center space-x-2">
                 <div className={`w-2 h-2 rounded-full ${step === 'register' ? 'bg-brand-blue w-6' : 'bg-slate-300'} transition-all`}></div>
                 <div className={`w-2 h-2 rounded-full ${step === 'payment' ? 'bg-brand-blue w-6' : 'bg-slate-300'} transition-all`}></div>
                 <div className={`w-2 h-2 rounded-full ${step === 'success' ? 'bg-green-500 w-6' : 'bg-slate-300'} transition-all`}></div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bootcamp;
