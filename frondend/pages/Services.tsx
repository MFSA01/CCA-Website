import React, { useState } from 'react';
import RevealOnScroll from '../components/RevealOnScroll';
import { SERVICES } from '../constants';
import { Code, Database, Palette, Video, Layout, BarChart, CheckCircle, X, Send, Loader2, MessageSquare, CheckCircle2 } from 'lucide-react';

const iconMap = {
  Code,
  Database,
  Palette,
  Video,
  Layout,
  BarChart
};

const Services: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const handleOpenModal = (serviceTitle: string) => {
    setSelectedService(serviceTitle);
    setFormData({ name: '', email: '', message: '' }); 
    setIsSuccess(false);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      console.log('Consultation Request:', { service: selectedService, ...formData });
    }, 2000);
  };

  return (
    <div className="bg-white min-h-screen">
      <div className="bg-slate-900 py-24 px-4 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Layanan <span className="text-4xl md:text-5xl font-bold text-blue-700 mb-4">CC</span><span className="text-4xl md:text-5xl font-bold text-orange-600 mb-4">A</span> </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-lg">
          Kami menyediakan solusi digital terintegrasi untuk pertumbuhan bisnis Anda melalui teknologi dan kreativitas.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {SERVICES.map((service, index) => {
            const Icon = iconMap[service.iconName];
            return (
              <RevealOnScroll key={service.id} delay={index * 50} animation="fade-up">
                <div className="h-full flex flex-col bg-slate-50 p-8 rounded-2xl border border-slate-100 hover:border-brand-blue/30 transition duration-300">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-brand-orange shadow-sm mb-6">
                    <Icon size={32} />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">{service.title}</h3>
                  <p className="text-slate-600 mb-6 flex-grow leading-relaxed">{service.description}</p>
                  
                  <ul className="space-y-2 mb-8">
                    <li className="flex items-center space-x-2 text-sm text-slate-500">
                      <CheckCircle size={16} className="text-green-500" />
                      <span>Profesional Team</span>
                    </li>
                    <li className="flex items-center space-x-2 text-sm text-slate-500">
                      <CheckCircle size={16} className="text-green-500" />
                      <span>High Quality Output</span>
                    </li>
                  </ul>

                  <button 
                    onClick={() => handleOpenModal(service.title)}
                    className="w-full py-3 rounded-lg border border-brand-blue text-brand-blue font-medium hover:bg-brand-blue hover:text-white transition"
                  >
                    Konsultasi Gratis
                  </button>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>

      <div className="bg-slate-50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Bagaimana Kami Bekerja</h2>
            <div className="h-1 w-20 bg-brand-orange mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
             {[
               { step: '01', title: 'Consultation', desc: 'Diskusi mendalam mengenai kebutuhan dan tujuan proyek Anda.' },
               { step: '02', title: 'Strategy & Design', desc: 'Merancang solusi dan desain prototipe yang sesuai.' },
               { step: '03', title: 'Development', desc: 'Eksekusi teknis dengan standar coding dan editing terbaik.' },
               { step: '04', title: 'Delivery', desc: 'Penyerahan hasil akhir dan support berkelanjutan.' }
             ].map((item, idx) => (
               <RevealOnScroll key={idx} delay={idx * 180} animation="fade-up">
                 <div className="relative p-6 text-center">
                   <div className="text-6xl font-black text-slate-300 mb-4 absolute -top-12 left-1/2 -translate-x-1/2 -z-10 select-none">
                     {item.step}
                   </div>
                   <h3 className="text-xl font-bold text-slate-900 mb-2 relative z-10">{item.title}</h3>
                   <p className="text-slate-500 text-sm relative z-10">{item.desc}</p>
                 </div>
               </RevealOnScroll>
             ))}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden relative">
            
            <button 
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition z-10"
            >
              <X size={24} />
            </button>

            <div className="p-8">
              {!isSuccess ? (
                <>
                  <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-brand-blue/10 rounded-full flex items-center justify-center mx-auto mb-4 text-brand-blue">
                      <MessageSquare size={24} />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900">Mulai Konsultasi</h3>
                    <p className="text-slate-500 text-sm mt-1">
                      Tertarik dengan layanan <span className="font-semibold text-brand-orange">{selectedService}</span>? Isi form di bawah ini.
                    </p>
                  </div>

                  <form action="https://formsubmit.co/craftcode50@gmail.com" method="POST" className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
                      <input 
                        type="text" 
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-transparent outline-none transition"
                        placeholder="Masukkan nama Anda"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Alamat Email</label>
                      <input 
                        type="email" 
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-transparent outline-none transition"
                        placeholder="Masukkan Email Anda"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Topik Konsultasi</label>
                      <textarea 
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        required
                        rows={4}
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-transparent outline-none transition resize-none"
                        placeholder="Ceritakan sedikit tentang kebutuhan proyek Anda..."
                      />
                    </div>

                    <div className="pt-2">
                      <button 
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 bg-brand-blue text-white font-bold rounded-lg hover:bg-blue-600 transition shadow-lg shadow-blue-200 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 size={20} className="animate-spin" />
                            <span>Mengirim...</span>
                          </>
                        ) : (
                          <>
                            <Send size={18} />
                            <span>Kirim Permintaan</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="text-center py-8 animate-fade-up">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 size={40} className="text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Permintaan Terkirim!</h3>
                  <p className="text-slate-600 mb-8">
                    Terima kasih <strong>{formData.name}</strong>. Tim kami akan segera menghubungi Anda melalui email <strong>{formData.email}</strong> dalam waktu 1x24 jam.
                  </p>
                  <button 
                    onClick={handleCloseModal}
                    className="w-full py-3 bg-slate-100 text-slate-700 font-bold rounded-lg hover:bg-slate-200 transition"
                  >
                    Tutup
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Services;