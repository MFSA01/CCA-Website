
import { Service, Course, Slide, Testimonial } from './types';

export const HERO_SLIDES: Slide[] = [
  {
    id: 1,
    title: "Masa Depan Digital Dimulai Di Sini",
    subtitle: "CCA menggabungkan keahlian Craft & Code untuk solusi Data Science, Web Development, dan Multimedia terbaik.",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1920&auto=format&fit=crop", 
    ctaText: "Jelajahi Layanan",
    ctaLink: "/services"
  },
  {
    id: 2,
    title: "Tingkatkan Skill, Raih Karir Impian",
    subtitle: "Bergabung dengan Bootcamp intensif kami dan dapatkan sertifikat profesional yang diakui industri.",
    image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1920&auto=format&fit=crop", 
    ctaText: "Lihat Bootcamp",
    ctaLink: "/bootcamp"
  },
  {
    id: 3,
    title: "Kreativitas Tanpa Batas",
    subtitle: "Layanan desain dan multimedia kelas dunia untuk memvisualisasikan ide brilian Anda.",
    image: "https://images.unsplash.com/photo-1600607686527-6fb886090705?q=80&w=1920&auto=format&fit=crop", 
    ctaText: "Hubungi Kami",
    ctaLink: "/contact"
  }
];

export const SERVICES: Service[] = [
  {
    id: '1',
    title: 'Web Development',
    description: 'Pembuatan website responsif, aplikasi web progresif, dan sistem backend yang handal menggunakan teknologi terkini.',
    iconName: 'Code'
  },
  {
    id: '2',
    title: 'Data Science',
    description: 'Analisis data mendalam, machine learning, dan visualisasi data untuk membantu pengambilan keputusan bisnis.',
    iconName: 'Database'
  },
  {
    id: '3',
    title: 'UI/UX Design',
    description: 'Desain antarmuka yang modern, intuitif, dan user-friendly untuk meningkatkan pengalaman pengguna.',
    iconName: 'Layout'
  },
  {
    id: '4',
    title: 'Multimedia & Editing',
    description: 'Jasa editing video profesional, motion graphics, dan desain grafis untuk kebutuhan branding.',
    iconName: 'Video'
  },
  {
    id: '5',
    title: 'Business Intelligence',
    description: 'Transformasi data mentah menjadi wawasan bisnis yang dapat ditindaklanjuti.',
    iconName: 'BarChart'
  },
  {
    id: '6',
    title: 'Digital Branding',
    description: 'Strategi visual menyeluruh untuk membangun identitas merek yang kuat di era digital.',
    iconName: 'Palette'
  }
];

export const COURSES: Course[] = [
  {
    id: '1', 
    title: 'Fullstack Web Mastery',
    category: 'Web Dev',
    level: 'Intermediate',
    duration: '12 Minggu',
    price: 'Rp 4.500.000',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80', 
    description: 'Kuasai MERN Stack (MongoDB, Express, React, Node) dari nol hingga mahir.'
  },
  {
    id: '2',
    title: 'Data Science Zero to Hero',
    category: 'Data Science',
    level: 'Beginner',
    duration: '16 Minggu',
    price: 'Rp 5.200.000',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80', 
    description: 'Pelajari Python, Pandas, dan Machine Learning dasar dengan studi kasus nyata.'
  },
  {
    id: '3',
    title: 'Creative Multimedia Pro',
    category: 'Multimedia',
    level: 'Beginner',
    duration: '8 Minggu',
    price: 'Rp 3.000.000',
    image: 'https://images.unsplash.com/photo-1626785774625-ddcddc3445e9?auto=format&fit=crop&w=800&q=80', 
    description: 'Bootcamp intensif editing video (Premiere Pro) dan desain grafis (Photoshop/Illustrator).'
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    name: "Andi Saputra",
    role: "Alumni Web Dev",
    content: "Kurikulum di CCA sangat relevan dengan kebutuhan industri. Saya langsung dapat kerja setelah lulus!",
    foto: "https://ui-avatars.com/api/?name=Andi+Saputra&background=0ea5e9&color=fff"
  },
  {
    id: 2,
    name: "Siti Aminah",
    role: "Client Data Science",
    content: "CCA membantu perusahaan kami mengolah big data menjadi insight yang sangat berharga. Sangat profesional.",
    foto: "https://ui-avatars.com/api/?name=Siti+Aminah&background=f97316&color=fff"
  },
  {
    id: 3,
    name: "Budi Santoso",
    role: "Freelance Designer",
    content: "Sertifikat dari CCA sangat membantu portofolio saya terlihat lebih profesional di mata klien.",
    foto: "https://ui-avatars.com/api/?name=Budi+Santoso&background=0f172a&color=fff"
  },
  {
    id: 4,
    name: "Rina Wati",
    role: "Product Manager",
    content: "Tim CCA sangat responsif dalam mengerjakan request fitur UI/UX untuk aplikasi startup kami.",
    foto: "https://ui-avatars.com/api/?name=Rina+Wati&background=random"
  },
  {
    id: 5,
    name: "Startup Maju Jaya",
    role: "Corporate Client",
    content: "Layanan Web Development yang luar biasa. Website kami kini load 3x lebih cepat dari sebelumnya.",
    foto: "https://ui-avatars.com/api/?name=Maju+Jaya&background=random"
  },
  {
    id: 6,
    name: "Dimas Anggara",
    role: "Alumni Bootcamp",
    content: "Materi Data Science-nya daging semua! Mentornya praktisi asli yang sabar mengajarkan dari nol.",
    foto: "https://ui-avatars.com/api/?name=Dimas+Anggara&background=random"
  }
];
