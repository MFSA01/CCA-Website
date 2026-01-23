
import React from 'react';
import RevealOnScroll from '../components/RevealOnScroll';
import { Target, Lightbulb, Users, Award, Briefcase, Linkedin, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

const TEAM_MEMBERS = [
  {
    id: 1,
    name: "Muhammad Pangeran Nabil",
    role: "Direktur Utama (CEO)",
    bio: "Spesialis Data Science & AI Enggineering. Memimpin CCA dalam menghadirkan solusi digital yang inovatif.",
    image: "nabil.jpeg"
  },
  {
    id: 2,
    name: "Aldo Alrad",
    role: "Project & Operation Lead (COO)",
    bio: "Memiliki Pemikiran yang Matang pada eksekusi proyek dan operasional harian CCA.",
    image: "img/aldo.jpeg"
  },
  {
    id: 3,
    name: "Muhammad Farrel Satrio A",
    role: "Direktur Teknologi & Data (CTO)",
    bio: "Ahli arsitektur sistem dan fullstack development. Memastikan setiap baris kode di CCA efisien dan scalable.",
    image: "img/farrel.png"
  },
  {
    id: 4,
    name: "Fikki Rahmat Maulana",
    role: "Direktur Marketing & Creative (CMO)",
    bio: "Spesialis Content Creator dan Digital Marketing. Membangun citra merek CCA yang kuat dan menarik.",
    image: "img/fikki.jpg"
  },
  {
    id: 5,
    name: "Taqwa Abdilah",
    role: "Direktur Pelatihan & Pengembangan (CLO)",
    bio: "Memastikan pelatihan di CCA Bootcamp relevan dengan kebutuhan industri dan berkualitas tinggi.",
    image: "img/taqwa.jpeg"
  }
];

const About: React.FC = () => {
  return (
    <div className="bg-white min-h-screen">
      <div className="relative bg-slate-900 py-24 px-4 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <RevealOnScroll animation="fade-up">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Menggabungkan <span className="text-brand-blue">Logika</span> & <span className="text-brand-orange">Estetika</span>
            </h1>
            <p className="text-slate-400 max-w-3xl mx-auto text-lg md:text-xl leading-relaxed">
              Mengenal lebih dekat CCA (Craft & Code Agency), tempat di mana data bertemu desain, dan kode bertemu kreativitas.
            </p>
          </RevealOnScroll>
        </div>
      </div>

      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <RevealOnScroll animation="slide-right">
            <div className="relative">
              <div className="absolute -top-4 -left-4 w-24 h-24 bg-brand-orange/10 rounded-full z-0"></div>
              <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-brand-blue/10 rounded-full z-0"></div>
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80"
                alt="CCA Team Working"
                className="relative z-10 rounded-2xl shadow-2xl border-4 border-white"
              />
            </div>
          </RevealOnScroll>

          <RevealOnScroll animation="slide-left">
            <div>
              <h4 className="text-brand-blue font-bold uppercase tracking-wider mb-2">Siapa Kami</h4>
              <h2 className="text-3xl font-bold text-slate-900 mb-6">Hybrid Agency untuk Era Digital</h2>
              <div className="space-y-4 text-slate-600 leading-relaxed">
                <p>
                  Didirikan pada tahun 2019, <strong>CCA (Craft & Code Agency)</strong> lahir dari keresahan akan kesenjangan antara dunia teknis (coding/data) dan dunia kreatif (desain/multimedia). Banyak agensi hebat dalam coding tapi kaku dalam desain, atau sebaliknya.
                </p>
                <p>
                  CCA hadir sebagai jembatan. Kami adalah kolektif profesional yang terdiri dari Data Scientist, Fullstack Developer, Creative Designer, dan Videographer. Kami percaya bahwa solusi digital terbaik tidak hanya harus berfungsi dengan baik secara logika, tetapi juga harus menyentuh hati penggunanya melalui estetika.
                </p>
                <p>
                  Selain melayani klien korporat, kami juga memiliki misi edukasi melalui <strong>CCA Bootcamp</strong>, mencetak talenta digital baru yang siap kerja dengan standar "Hybrid Skill".
                </p>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <RevealOnScroll delay={0} animation="fade-up">
              <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 h-full hover:-translate-y-1 transition-transform duration-300">
                <div className="w-12 h-12 bg-blue-100 text-brand-blue rounded-lg flex items-center justify-center mb-6">
                  <Target size={28} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Visi Kami</h3>
                <p className="text-slate-600">
                  Menjadi ekosistem digital terdepan di Indonesia yang mengintegrasikan kecerdasan data dan keindahan visual untuk memberdayakan bisnis dan individu.
                </p>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={100} animation="fade-up">
              <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 h-full hover:-translate-y-1 transition-transform duration-300">
                <div className="w-12 h-12 bg-orange-100 text-brand-orange rounded-lg flex items-center justify-center mb-6">
                  <Lightbulb size={28} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Misi Kami</h3>
                <ul className="space-y-2 text-slate-600 text-sm">
                  <li>• Memberikan solusi digital end-to-end yang inovatif.</li>
                  <li>• Mengedukasi talenta muda melalui kurikulum industri.</li>
                  <li>• Mendorong transformasi digital UMKM dan Korporasi.</li>
                </ul>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={200} animation="fade-up">
              <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 h-full hover:-translate-y-1 transition-transform duration-300">
                <div className="w-12 h-12 bg-slate-100 text-slate-700 rounded-lg flex items-center justify-center mb-6">
                  <Users size={28} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Nilai Kami</h3>
                <p className="text-slate-600">
                  <strong className="text-brand-blue">C</strong>ollaboration (Kolaborasi)<br />
                  <strong className="text-brand-blue">C</strong>reativity (Kreativitas)<br />
                </p>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Struktur Organisasi</h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Dibalik setiap proyek sukses CCA, terdapat para pemimpin visioner yang berdedikasi.
          </p>
          <div className="w-20 h-1 bg-brand-blue mx-auto mt-6 rounded-full"></div>
        </div>

        <div className="flex justify-center mb-12">
          <RevealOnScroll animation="fade-up">
            <div className="bg-white p-6 rounded-2xl shadow-xl border-t-4 border-brand-blue max-w-sm text-center transform hover:scale-105 transition-transform duration-300">
              <div className="relative w-40 h-40 mx-auto mb-6">
                <div className="absolute inset-0 bg-brand-blue rounded-full blur-lg opacity-20"></div>
                <img
                  src={TEAM_MEMBERS[0].image}
                  alt={TEAM_MEMBERS[0].name}
                  className="w-full h-full object-cover rounded-full border-4 border-white shadow-md relative z-10"
                />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">{TEAM_MEMBERS[0].name}</h3>
              <p className="text-brand-blue font-bold uppercase text-sm tracking-wider mb-4">{TEAM_MEMBERS[0].role}</p>
              <p className="text-slate-600 text-sm mb-6">{TEAM_MEMBERS[0].bio}</p>
            </div>
          </RevealOnScroll>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {TEAM_MEMBERS.slice(1).map((member, index) => (
            <RevealOnScroll key={member.id} delay={index * 100} animation="fade-up">
              <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-100 hover:shadow-xl transition-shadow duration-300 h-full flex flex-col items-center text-center group">
                <div className="w-32 h-32 mb-4 overflow-hidden rounded-full border-2 border-slate-100 group-hover:border-brand-orange transition-colors">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">{member.name}</h3>
                <p className="text-xs font-bold text-brand-orange uppercase mb-3 bg-orange-50 px-2 py-1 rounded">{member.role}</p>
                <p className="text-slate-500 text-sm mb-4 flex-grow">{member.bio}</p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      <section className="py-20 bg-slate-900 text-white text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8">Ingin Bergabung atau Berkolaborasi?</h2>
          <p className="text-slate-400 mb-10 text-lg">
            Kami selalu terbuka untuk talenta baru dan kemitraan strategis. Mari ciptakan dampak digital bersama CCA.
          </p>
          <div className="flex justify-center space-x-4">
            <Link to="/services" className="px-8 py-3 bg-brand-orange hover:bg-orange-600 rounded-full font-bold transition">Hubungi Kami</Link>
            <Link to="/bootcamp" className="px-8 py-3 border border-white hover:bg-white hover:text-slate-900 rounded-full font-bold transition">Lihat Kelas</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
