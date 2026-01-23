
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import HeroSlider from '../components/HeroSlider';
import RevealOnScroll from '../components/RevealOnScroll';
import { SERVICES, TESTIMONIALS } from '../constants';
import { Code, Database, Palette, Video, Layout, BarChart, ArrowRight, CheckCircle2, Quote, Users, Trophy, Briefcase, Calendar, Loader2 } from 'lucide-react';
import { fetchPublicCourses } from '../services/courseService';
import { Course } from '../types';

const iconMap = {
  Code,
  Database,
  Palette,
  Video,
  Layout,
  BarChart
};

const StatCounter = ({ end, suffix = '', label, icon: Icon }: { end: number, suffix?: string, label: string, icon: any }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !hasAnimated.current) {
        hasAnimated.current = true;
        
        let start = 0;
        const duration = 2000; 
        const increment = end / (duration / 16); 
        
        const timer = setInterval(() => {
          start += increment;
          if (start >= end) {
            setCount(end);
            clearInterval(timer);
          } else {
            setCount(Math.ceil(start));
          }
        }, 16);
      }
    }, { threshold: 0.5 });

    if (ref.current) observer.observe(ref.current);
    
    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, [end]);

  return (
    <div ref={ref} className="text-center p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="w-12 h-12 bg-brand-blue/10 rounded-full flex items-center justify-center text-brand-blue mx-auto mb-4">
        <Icon size={24} />
      </div>
      <h3 className="text-4xl font-extrabold text-slate-900 mb-2">
        {count}{suffix}
      </h3>
      <p className="text-slate-500 font-medium">{label}</p>
    </div>
  );
};

const Home: React.FC = () => {
  const [currentTestimonialIndex, setCurrentTestimonialIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(3);
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) setItemsPerView(1);
      else if (window.innerWidth < 1024) setItemsPerView(2);
      else setItemsPerView(3);
    };
    
    handleResize(); 
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
      const loadCourses = async () => {
          try {
              const data = await fetchPublicCourses();
              setCourses(data.slice(0, 3));
          } catch (error) {
              console.error(error);
          } finally {
              setLoadingCourses(false);
          }
      };
      loadCourses();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonialIndex((prev) => 
        (prev + 1) % Math.ceil(TESTIMONIALS.length / 1) 
      );
    }, 5000); 

    return () => clearInterval(interval);
  }, [itemsPerView]);

  return (
    <div className="bg-slate-50">
      <HeroSlider />

      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <RevealOnScroll animation="fade-up">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="w-full md:w-1/2">
              <img 
                src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=800&q=80" 
                alt="About CCA Team" 
                className="rounded-2xl shadow-2xl"
              />
            </div>
            <div className="w-full md:w-1/2">
              <h4 className="text-brand-orange font-bold uppercase tracking-wider mb-2">Tentang CCA</h4>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">
                Bridging Creativity & Technology
              </h2>
              <p className="text-slate-600 mb-6 text-lg leading-relaxed">
                CCA (Craft & Code Agency) hadir sebagai solusi hybrid untuk kebutuhan digital Anda. Kami tidak hanya membangun sistem, tapi juga menciptakan karya seni.
              </p>
              <ul className="space-y-4 mb-8">
                {['Expert Team Member', 'Sertifikat Bootcamp Resmi', 'Full Support Service'].map((item, i) => (
                  <li key={i} className="flex items-center space-x-3">
                    <CheckCircle2 className="text-brand-blue" />
                    <span className="text-slate-700 font-medium">{item}</span>
                  </li>
                ))}
              </ul>
              <Link to="/about" className="text-brand-blue font-semibold hover:text-brand-orange transition flex items-center space-x-2">
                <span>Pelajari Lebih Lanjut</span>
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Layanan Unggulan</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Solusi komprehensif dari hulu ke hilir untuk transformasi digital bisnis Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SERVICES.slice(0, 3).map((service, index) => {
              const Icon = iconMap[service.iconName];
              return (
                <RevealOnScroll key={service.id} delay={index * 100} animation="fade-up">
                  <div className="bg-slate-50 p-8 rounded-2xl hover:shadow-xl transition-shadow duration-300 border border-slate-100 group">
                    <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center text-brand-blue shadow-sm mb-6 group-hover:bg-brand-orange group-hover:text-white transition-colors duration-300">
                      <Icon size={28} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">{service.title}</h3>
                    <p className="text-slate-600 mb-4">{service.description}</p>
                    <Link to="/services" className="text-brand-blue font-medium hover:underline text-sm">Detail Layanan &rarr;</Link>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
          
          <div className="text-center mt-12">
            <Link to="/services" className="inline-block px-8 py-3 rounded-full border-2 border-slate-900 text-slate-900 font-semibold hover:bg-slate-900 hover:text-white transition">
              Lihat Semua Layanan
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-slate-900 to-slate-800 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12">
            <div className="max-w-2xl">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-brand-orange">CCA Bootcamp</h2>
              <p className="text-slate-300 text-lg">
                Tingkatkan hard-skill Anda di bidang Data, Coding, dan Kreatif. Dapatkan sertifikat kompetensi untuk menunjang karir.
              </p>
            </div>
            <Link to="/bootcamp" className="hidden md:flex items-center space-x-2 text-brand-blue hover:text-white transition mt-4 md:mt-0">
              <span>Lihat Kelas</span>
              <ArrowRight size={20} />
            </Link>
          </div>

          {loadingCourses ? (
             <div className="flex justify-center py-10">
                 <Loader2 size={32} className="animate-spin text-brand-blue" />
             </div>
          ) : courses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {courses.map((course, index) => (
                <RevealOnScroll key={course.id} delay={index * 150} animation="fade-up">
                    <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden hover:transform hover:-translate-y-2 transition duration-300 h-full flex flex-col">
                        <img src={course.image} alt={course.title} className="w-full h-48 object-cover" />
                        <div className="p-6 flex flex-col flex-grow">
                            <span className="inline-block px-3 py-1 bg-brand-orange/20 text-brand-orange text-xs font-bold rounded-full mb-3 w-fit">
                            {course.category}
                            </span>
                            <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                            <p className="text-slate-300 text-sm mb-4 line-clamp-2">{course.description}</p>
                            <div className="mt-auto flex justify-between items-center">
                            <span className="text-brand-blue font-bold">{course.price}</span>
                            <Link to="/bootcamp" className="text-sm font-medium hover:text-brand-orange">Daftar &rarr;</Link>
                            </div>
                        </div>
                    </div>
                </RevealOnScroll>
                ))}
            </div>
          ) : (
             <div className="text-center text-slate-400">Kelas akan segera tersedia.</div>
          )}
        </div>
      </section>

      <section className="py-20 bg-slate-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900">Apa Kata Mereka?</h2>
            <h6 className="text-1xl font-bold text-slate-700 mt-4 mb-6">Testimoni yang telah menggunakan jasa kami</h6>
            <div className="w-20 h-1 bg-brand-blue mx-auto mt-4 rounded-full"></div>
          </div>
          
          <div className="relative">
            <div className="overflow-hidden">
               <div 
                 className="flex transition-transform duration-700 ease-in-out"
                 style={{ 
                   transform: `translateX(-${currentTestimonialIndex * (100 / itemsPerView)}%)` 
                 }}
               >
                 {TESTIMONIALS.concat(TESTIMONIALS).map((t, index) => (
                   <div 
                    key={`${t.id}-${index}`} 
                    className="flex-shrink-0 px-4"
                    style={{ width: `${100 / itemsPerView}%` }}
                   >
                     <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 h-full flex flex-col relative group hover:border-brand-blue/30 transition-colors">
                        <Quote className="absolute top-6 right-6 text-slate-100 group-hover:text-brand-blue/10 transition-colors" size={40} />
                        <p className="text-slate-600 italic mb-6 leading-relaxed flex-grow">"{t.content}"</p>
                        <div className="flex items-center space-x-4 mt-auto">
                          <img src={t.foto} alt={t.name} className="w-12 h-12 rounded-full object-cover border-2 border-slate-50" />
                          <div>
                            <h4 className="font-bold text-slate-900 text-sm">{t.name}</h4>
                            <p className="text-xs text-brand-blue uppercase font-bold tracking-wide">{t.role}</p>
                          </div>
                        </div>
                     </div>
                   </div>
                 ))}
               </div>
            </div>

            <div className="flex justify-center mt-8 space-x-2">
               {TESTIMONIALS.map((_, idx) => (
                 <button
                   key={idx}
                   onClick={() => setCurrentTestimonialIndex(idx)}
                   className={`h-2 rounded-full transition-all duration-300 ${
                     idx === currentTestimonialIndex % TESTIMONIALS.length
                       ? 'w-8 bg-brand-blue' 
                       : 'w-2 bg-slate-300 hover:bg-slate-400'
                   }`}
                   aria-label={`Go to slide ${idx + 1}`}
                 />
               ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <StatCounter end={150} suffix="+" label="Project Selesai" icon={Briefcase} />
              <StatCounter end={98} suffix="%" label="Klien Puas" icon={Trophy} />
              <StatCounter end={500} suffix="+" label="Alumni Bootcamp" icon={Users} />
              <StatCounter end={5} suffix=" Thn" label="Pengalaman" icon={Calendar} />
           </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-blue-900 to-orange-700 text-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center px-4">
          <RevealOnScroll animation="fade-up">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Siap Memulai Proyek atau Belajar Hal Baru?</h2>
            <p className="text-white/80 text-lg mb-8">
              Bergabunglah dengan ribuan klien dan siswa yang telah mempercayai CCA.
            </p>
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link to="/login" className="px-8 py-4 bg-white text-brand-blue font-bold rounded-full shadow-lg hover:bg-slate-100 transition">
                Daftar Sekarang
              </Link>
              <Link to="/services" className="px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-full hover:bg-white/10 transition">
                Hubungi Sales
              </Link>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
};

export default Home;
