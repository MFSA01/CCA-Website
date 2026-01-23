import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Linkedin, Mail, MapPin, Phone } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div>
            <Link to="/" className="flex items-center space-x-2 mb-4">
              {/* <div className="w-8 h-8 bg-gradient-to-br from-brand-blue to-brand-orange rounded-lg flex items-center justify-center text-white font-bold text-lg">
                C
              </div> */}
              <img src="img/icon.png" alt="logo-cca" className="h-8 w-auto"/>
              <span className="text-xl font-bold">
                <span className="text-blue-500">CC</span><span className="font-normal text-orange-500">Agency</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Hybrid Agency yang menyatukan Data Science, Web Programming, dan Multimedia untuk solusi digital masa depan Anda.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-slate-400 hover:text-brand-orange transition"><Facebook size={20} /></a>
              <a href="#" className="text-slate-400 hover:text-brand-orange transition"><Twitter size={20} /></a>
              <a href="#" className="text-slate-400 hover:text-brand-orange transition"><Instagram size={20} /></a>
              <a href="#" className="text-slate-400 hover:text-brand-orange transition"><Linkedin size={20} /></a>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-6 text-brand-blue">Tautan Cepat</h3>
            <ul className="space-y-3">
              <li><Link to="/" className="text-slate-400 hover:text-white transition text-sm">Beranda</Link></li>
              <li><Link to="/services" className="text-slate-400 hover:text-white transition text-sm">Layanan Kami</Link></li>
              <li><Link to="/bootcamp" className="text-slate-400 hover:text-white transition text-sm">Bootcamp & Kelas</Link></li>
              <li><Link to="/login" className="text-slate-400 hover:text-white transition text-sm">Login Member</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-6 text-brand-blue">Layanan</h3>
            <ul className="space-y-3">
              <li className="text-slate-400 text-sm">Web Development</li>
              <li className="text-slate-400 text-sm">Data Science / Analytics</li>
              <li className="text-slate-400 text-sm">Video Editing</li>
              <li className="text-slate-400 text-sm">UI/UX Design</li>
              <li className="text-slate-400 text-sm">Digital Branding</li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-6 text-brand-blue">Hubungi Kami</h3>
            <ul className="space-y-4">
              <li className="flex items-start space-x-3 text-slate-400 text-sm">
                <MapPin size={18} className="mt-0.5 shrink-0 text-brand-orange" />
                <span>Jl. Parangtritis KM 20 , Daerah Istimewa Yogyakarta, Indonesia</span>
              </li>
              <li className="flex items-center space-x-3 text-slate-400 text-sm">
                <Mail size={18} className="text-brand-orange" />
                <span>craftcode50@gmail.com</span>
              </li>
              <li className="flex items-center space-x-3 text-slate-400 text-sm">
                <Phone size={18} className="text-brand-orange" />
                <span>+62 123 456 789</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 text-center">
          <p className="text-slate-500 text-sm">
            &copy; {new Date().getFullYear()} CCA (Craft & Code Agency). All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;