
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, ChevronRight, CheckCircle, PlayCircle, 
  Menu, X, ArrowLeft, CheckCircle2, Lock, 
  Maximize2, Minimize2, BookOpen, Clock, Award, HelpCircle, XCircle, RotateCcw, ThumbsUp
} from 'lucide-react';
import { CourseDetail, Lesson, QuizContent, QuizQuestion } from '../types';
import { fetchCourseContent, updateLessonProgress } from '../services/courseService';

const LearningRoom: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  
  const [quizAnswers, setQuizAnswers] = useState<{[key: number]: number}>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  const contentContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadData = async () => {
      if (!courseId) return;
      setLoading(true);
      const data = await fetchCourseContent(courseId);
      if (data) {
        setCourse(data);
        const allLessons = data.modules.flatMap(m => m.lessons);
        const firstIncomplete = allLessons.find(l => !l.isCompleted);
        const initialLesson = firstIncomplete || allLessons[0];
        
        setActiveLesson(initialLesson);
        
        const parentModule = data.modules.find(m => m.lessons.some(l => l.id === initialLesson.id));
        if (parentModule) setActiveModuleId(parentModule.id);
      }
      setLoading(false);
    };

    loadData();
  }, [courseId]);

  const handleLessonComplete = async (lessonId: string) => {
    if (!course || !activeLesson) return;

    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);

    const updatedModules = course.modules.map(mod => ({
        ...mod,
        lessons: mod.lessons.map(les => 
            les.id === lessonId ? { ...les, isCompleted: true } : les
        )
    }));

    const updatedCourse = { ...course, modules: updatedModules };
    setCourse(updatedCourse);
    setActiveLesson(prev => prev ? { ...prev, isCompleted: true } : null);

    await updateLessonProgress(course.id, lessonId);
  };

  const handleLessonChange = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);

    if (contentContainerRef.current) {
        contentContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
    }
  };

  const toggleModule = (modId: string) => {
    setActiveModuleId(prev => prev === modId ? null : modId);
  };

  const calculateProgress = () => {
    if (!course) return 0;
    const allLessons = course.modules.flatMap(m => m.lessons);
    if (allLessons.length === 0) return 0;
    const completed = allLessons.filter(l => l.isCompleted).length;
    return Math.round((completed / allLessons.length) * 100);
  };

  const navigateLesson = (direction: 'next' | 'prev') => {
    if (!course || !activeLesson) return;
    const allLessons = course.modules.flatMap(m => m.lessons);
    const currentIndex = allLessons.findIndex(l => l.id === activeLesson.id);
    
    if (direction === 'next' && currentIndex < allLessons.length - 1) {
        const nextLesson = allLessons[currentIndex + 1];
        handleLessonChange(nextLesson);
        
        const nextModule = course.modules.find(m => m.lessons.some(l => l.id === nextLesson.id));
        if (nextModule && nextModule.id !== activeModuleId) {
             setActiveModuleId(nextModule.id);
        }
    } else if (direction === 'prev' && currentIndex > 0) {
        handleLessonChange(allLessons[currentIndex - 1]);
    }
  };
  const handleQuizOptionSelect = (questionId: number, optionId: number) => {
    if (quizSubmitted) return;
    setQuizAnswers(prev => ({
        ...prev,
        [questionId]: optionId
    }));
  };

  const submitQuiz = () => {
    if (!activeLesson || typeof activeLesson.content === 'string') return;
    const quizContent = activeLesson.content as QuizContent;
    
    let correctCount = 0;
    quizContent.questions.forEach(q => {
        if (quizAnswers[q.id] === q.correctOptionId) {
            correctCount++;
        }
    });

    const finalScore = Math.round((correctCount / quizContent.questions.length) * 100);
    setQuizScore(finalScore);
    setQuizSubmitted(true);

    const passingScore = quizContent.passingScore || 80;
    if (finalScore >= passingScore) {
        handleLessonComplete(activeLesson.id);
    }
  };

  const retryQuiz = () => {
      setQuizAnswers({});
      setQuizSubmitted(false);
      setQuizScore(0);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center animate-pulse">
            <div className="w-16 h-16 bg-brand-blue/20 rounded-full flex items-center justify-center mb-4">
                <BookOpen className="text-brand-blue" size={32} />
            </div>
            <p className="text-slate-500 font-medium">Menyiapkan Ruang Belajar...</p>
        </div>
      </div>
    );
  }

  if (!course) return <div>Course Not Found</div>;

  const progress = calculateProgress();
  const allLessons = course.modules.flatMap(m => m.lessons);
  const currentIndex = activeLesson ? allLessons.findIndex(l => l.id === activeLesson.id) : -1;

  const isQuiz = activeLesson?.type === 'quiz';
  const quizData = isQuiz ? (activeLesson?.content as QuizContent) : null;

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden font-sans selection:bg-brand-blue/20 selection:text-brand-blue">
      
      <div className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-4 z-40 shrink-0 sticky top-0">
        <div className="flex items-center gap-4 min-w-0">
            <button 
                onClick={() => navigate('/dashboard')} 
                className="group flex items-center justify-center w-10 h-10 rounded-full hover:bg-slate-100 transition text-slate-500"
                title="Kembali ke Dashboard"
            >
                <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            </button>
            <div className="h-8 w-[1px] bg-slate-200 hidden md:block"></div>
            <div className="truncate">
                <h1 className="font-bold text-slate-800 text-sm md:text-base truncate leading-tight">{course.title}</h1>
                <div className="flex items-center text-xs text-slate-500 mt-0.5">
                    <span className="hidden md:inline mr-1">Modul:</span>
                    <span className="text-brand-blue font-medium truncate max-w-[150px] md:max-w-none">
                        {course.modules.find(m => m.lessons.some(l => l.id === activeLesson?.id))?.title}
                    </span>
                </div>
            </div>
        </div>
        
        <div className="flex items-center gap-4 md:gap-6">
            {/* Desktop Progress */}
            <div className="hidden md:flex items-center gap-3">
                <div className="flex flex-col items-end">
                    <span className="text-xs font-bold text-slate-700">{progress}% Selesai</span>
                    <span className="text-[10px] text-slate-400">{allLessons.filter(l => l.isCompleted).length}/{allLessons.length} Materi</span>
                </div>
                <div className="w-12 h-12 relative flex items-center justify-center">
                    <svg className="transform -rotate-90 w-full h-full">
                        <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-slate-100" />
                        <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="4" fill="transparent" 
                            className="text-brand-blue transition-all duration-1000 ease-out" 
                            strokeDasharray={113}
                            strokeDashoffset={113 - (113 * progress) / 100}
                        />
                    </svg>
                    {progress === 100 && <Award size={14} className="absolute text-brand-orange" />}
                </div>
            </div>

            <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
                className={`p-2 rounded-lg transition-colors ${isSidebarOpen ? 'bg-brand-blue/10 text-brand-blue' : 'text-slate-600 hover:bg-slate-100'}`}
                title={isSidebarOpen ? "Fokus Mode (Tutup Sidebar)" : "Buka Daftar Materi"}
            >
                {isSidebarOpen ? <Maximize2 size={20}/> : <Minimize2 size={20}/>}
            </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        <div className={`
            absolute md:relative z-30 h-full w-80 bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ease-in-out transform
            ${isSidebarOpen ? 'translate-x-0 opacity-100' : '-translate-x-full md:w-0 md:opacity-0 md:overflow-hidden'}
        `}>
            <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Kurikulum Kelas</h2>
                <div className="mt-2 text-sm text-slate-600 font-medium flex items-center">
                    <BookOpen size={16} className="mr-2 text-brand-orange"/>
                    {course.modules.length} Modul • {allLessons.length} Pelajaran
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {course.modules.map((module, idx) => {
                    const isActiveModule = activeModuleId === module.id;
                    const completedInModule = module.lessons.filter(l => l.isCompleted).length;
                    
                    return (
                        <div key={module.id} className="border border-slate-100 rounded-xl overflow-hidden bg-white shadow-sm transition-shadow hover:shadow-md">
                            <button 
                                onClick={() => toggleModule(module.id)}
                                className={`w-full p-4 flex items-center justify-between text-left transition-colors ${isActiveModule ? 'bg-slate-50' : 'bg-white hover:bg-slate-50'}`}
                            >
                                <div>
                                    <h3 className="text-sm font-bold text-slate-800 line-clamp-1">
                                        <span className="mr-2 text-slate-400">#{idx + 1}</span>
                                        {module.title}
                                    </h3>
                                    <p className="text-[10px] text-slate-500 mt-1 ml-6">
                                        {completedInModule}/{module.lessons.length} Selesai
                                    </p>
                                </div>
                                <ChevronRight size={16} className={`text-slate-400 transition-transform duration-300 ${isActiveModule ? 'rotate-90' : ''}`} />
                            </button>

                            <div className={`transition-all duration-300 ease-in-out ${isActiveModule ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}`}>
                                <div className="bg-slate-50/50 p-2 space-y-1">
                                    {module.lessons.map((lesson) => {
                                        const isActive = activeLesson?.id === lesson.id;
                                        return (
                                            <button
                                                key={lesson.id}
                                                onClick={() => handleLessonChange(lesson)}
                                                className={`w-full flex items-start p-2 rounded-lg text-left transition-all duration-200 group relative ${
                                                    isActive 
                                                    ? 'bg-white shadow-sm text-brand-blue ring-1 ring-brand-blue/20' 
                                                    : 'text-slate-600 hover:bg-white hover:shadow-sm'
                                                }`}
                                            >
                                                {isActive && <div className="absolute left-0 top-2 bottom-2 w-1 bg-brand-blue rounded-r-full"></div>}

                                                <div className="mt-0.5 mr-3 shrink-0 relative z-10 pl-2">
                                                    {lesson.type === 'quiz' ? (
                                                       <HelpCircle size={16} className={`${isActive ? 'text-brand-blue' : 'text-slate-400'}`} />
                                                    ) : lesson.isCompleted ? (
                                                        <CheckCircle2 size={16} className="text-green-500 fill-green-50" />
                                                    ) : (
                                                        isActive ? <PlayCircle size={16} className="text-brand-blue animate-pulse"/> : <div className="w-4 h-4 rounded-full border-2 border-slate-300 group-hover:border-slate-400"></div>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className={`text-sm font-medium truncate ${isActive ? 'text-brand-blue' : 'text-slate-700'}`}>{lesson.title}</p>
                                                    <div className="flex items-center mt-1 text-[10px] text-slate-400">
                                                        <Clock size={10} className="mr-1"/>
                                                        {lesson.duration}
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>

        <div ref={contentContainerRef} className="flex-1 overflow-y-auto bg-slate-50/50 relative scroll-smooth">
            {activeLesson ? (
                <div className="max-w-4xl mx-auto min-h-full pb-20">
                    
                    <div className="bg-white border-b border-slate-100 px-6 py-10 md:px-12 md:py-14 mb-8">
                        <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-brand-orange mb-4 animate-fade-in">
                            <span className="bg-brand-orange/10 px-2 py-1 rounded">Modul {course.modules.findIndex(m => m.lessons.some(l => l.id === activeLesson.id)) + 1}</span>
                            <span>•</span>
                            <span>{activeLesson.duration} Estimasi</span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 leading-tight mb-4 animate-slide-up">
                            {activeLesson.title}
                        </h1>
                    </div>

                    <div className="px-6 md:px-12 animate-fade-in" style={{ animationDelay: '0.1s' }}>
                        
                        {isQuiz && quizData ? (
                            <div className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-slate-100 max-w-3xl mx-auto">
                                <div className="mb-6 flex justify-between items-center border-b border-slate-100 pb-4">
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-800">Ujian Kompetensi</h3>
                                        <p className="text-sm text-slate-500">Jawab semua pertanyaan dengan benar untuk lulus.</p>
                                    </div>
                                    <div className="bg-brand-blue/10 text-brand-blue px-4 py-2 rounded-lg font-bold">
                                        {quizData.questions.length} Soal
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    {quizData.questions.map((q, qIdx) => (
                                        <div key={q.id} className="animate-fade-up" style={{ animationDelay: `${qIdx * 100}ms` }}>
                                            <p className="font-bold text-slate-900 mb-4 flex">
                                                <span className="mr-2 text-slate-400">{qIdx + 1}.</span> {q.question}
                                            </p>
                                            <div className="space-y-3 pl-6">
                                                {q.options.map((opt) => {
                                                    const isSelected = quizAnswers[q.id] === opt.id;
                                                    const isCorrect = q.correctOptionId === opt.id;
                                                    const isWrongSelection = isSelected && !isCorrect;
                                                    
                                                    let borderClass = 'border-slate-200 hover:border-brand-blue';
                                                    let bgClass = 'bg-white';
                                                    let icon = <div className="w-5 h-5 rounded-full border-2 border-slate-300"></div>;

                                                    if (quizSubmitted) {
                                                        if (isCorrect) {
                                                            borderClass = 'border-green-500 ring-1 ring-green-500';
                                                            bgClass = 'bg-green-50';
                                                            icon = <CheckCircle2 size={20} className="text-green-600" />;
                                                        } else if (isWrongSelection) {
                                                            borderClass = 'border-red-500 ring-1 ring-red-500';
                                                            bgClass = 'bg-red-50';
                                                            icon = <XCircle size={20} className="text-red-600" />;
                                                        } else {
                                                            borderClass = 'border-slate-100 opacity-60';
                                                        }
                                                    } else if (isSelected) {
                                                        borderClass = 'border-brand-blue ring-1 ring-brand-blue';
                                                        bgClass = 'bg-blue-50';
                                                        icon = <div className="w-5 h-5 rounded-full border-[5px] border-brand-blue bg-white"></div>;
                                                    }

                                                    return (
                                                        <button
                                                            key={opt.id}
                                                            onClick={() => handleQuizOptionSelect(q.id, opt.id)}
                                                            disabled={quizSubmitted}
                                                            className={`w-full flex items-center p-4 border rounded-xl transition-all duration-200 text-left ${borderClass} ${bgClass}`}
                                                        >
                                                            <div className="mr-3 shrink-0">{icon}</div>
                                                            <span className={`text-sm ${isSelected || (quizSubmitted && isCorrect) ? 'font-medium text-slate-900' : 'text-slate-600'}`}>{opt.text}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-10 pt-6 border-t border-slate-100">
                                    {!quizSubmitted ? (
                                        <button 
                                            onClick={submitQuiz}
                                            disabled={Object.keys(quizAnswers).length !== quizData.questions.length}
                                            className="w-full py-4 bg-brand-blue text-white font-bold rounded-xl shadow-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                        >
                                            Submit Jawaban
                                        </button>
                                    ) : (
                                        <div className="text-center animate-fade-in">
                                            <div className="mb-4">
                                                <div className={`text-4xl font-black mb-2 ${quizScore >= (quizData.passingScore || 80) ? 'text-green-600' : 'text-red-500'}`}>
                                                    Nilai: {quizScore}
                                                </div>
                                                <p className="text-slate-500">
                                                    {quizScore >= (quizData.passingScore || 80)
                                                        ? 'Selamat! Anda lulus kompetensi ini.' 
                                                        : `Maaf, Anda belum lulus. Minimal nilai ${quizData.passingScore || 80}.`}
                                                </p>
                                            </div>
                                            {quizScore < (quizData.passingScore || 80) && (
                                                <button 
                                                    onClick={retryQuiz}
                                                    className="inline-flex items-center px-6 py-3 bg-slate-900 text-white font-bold rounded-full hover:bg-slate-800 transition shadow-lg"
                                                >
                                                    <RotateCcw size={18} className="mr-2" /> Ulangi Kuis
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <>
                                <article 
                                    className="prose prose-slate prose-lg max-w-none 
                                    prose-headings:font-bold prose-headings:text-slate-900 
                                    prose-p:text-slate-600 prose-p:leading-relaxed
                                    prose-a:text-brand-blue prose-a:no-underline hover:prose-a:underline
                                    prose-img:rounded-xl prose-img:shadow-lg
                                    prose-ul:list-disc prose-ul:ml-6
                                    prose-li:marker:text-brand-orange
                                    bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-slate-100"
                                    dangerouslySetInnerHTML={{ __html: activeLesson.content as string }}
                                />

                                <div className="mt-12 mb-8 flex justify-center">
                                    {activeLesson.isCompleted ? (
                                        <div className="bg-green-50 border border-green-200 rounded-xl p-6 flex items-center space-x-4 animate-fade-in">
                                            <div className="bg-green-100 p-2 rounded-full">
                                                <CheckCircle2 className="text-green-600" size={32} />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-slate-800">Materi Selesai!</h3>
                                                <p className="text-sm text-slate-500">Silakan lanjut ke materi berikutnya.</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <button 
                                            onClick={() => handleLessonComplete(activeLesson.id)}
                                            className="group relative flex items-center justify-center space-x-3 px-8 py-4 bg-slate-900 text-white font-bold rounded-full shadow-lg hover:bg-brand-blue transition-all duration-300 transform hover:scale-105"
                                        >
                                            <ThumbsUp size={20} className="group-hover:-rotate-12 transition-transform" />
                                            <span>Saya Sudah Paham & Lanjut</span>
                                        </button>
                                    )}
                                </div>
                            </>
                        )}

                    </div>
                </div>
            ) : (
                <div className="flex items-center justify-center h-full text-slate-400">Pilih pelajaran untuk memulai</div>
            )}
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-white/90 backdrop-blur-md px-6 py-3 rounded-full shadow-xl border border-white/20 z-50 transition-transform hover:-translate-y-1">
            <button 
                onClick={() => navigateLesson('prev')}
                disabled={currentIndex === 0}
                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-600 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                title="Pelajaran Sebelumnya"
            >
                <ChevronLeft size={24} />
            </button>
            
            <div className="h-6 w-[1px] bg-slate-200"></div>
            
            <span className="text-xs font-bold text-slate-500 tabular-nums">
                {currentIndex + 1} <span className="font-normal text-slate-300">/</span> {allLessons.length}
            </span>
            
            <div className="h-6 w-[1px] bg-slate-200"></div>

            <button 
                onClick={() => navigateLesson('next')}
                disabled={currentIndex === allLessons.length - 1}
                className="flex items-center space-x-2 bg-brand-dark text-white px-5 py-2 rounded-full hover:bg-slate-800 disabled:opacity-50 disabled:hover:bg-brand-dark transition-all shadow-lg shadow-slate-900/20"
            >
                <span className="text-sm font-bold">Lanjut</span>
                <ChevronRight size={18} />
            </button>
        </div>

        {showConfetti && (
            <div className="absolute inset-0 pointer-events-none z-[100] overflow-hidden flex justify-center items-start pt-20">
                 <div className="confetti-container">
                    {[...Array(20)].map((_, i) => (
                        <div key={i} className="confetti-piece" style={{
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 0.5}s`,
                            backgroundColor: ['#0ea5e9', '#f97316', '#22c55e', '#eab308'][Math.floor(Math.random() * 4)]
                        }}></div>
                    ))}
                 </div>
                 <div className="bg-white/90 backdrop-blur px-6 py-3 rounded-full shadow-2xl border border-green-100 flex items-center gap-3 animate-slide-up">
                    <CheckCircle2 className="text-green-500" size={24} />
                    <div>
                        <h4 className="font-bold text-slate-800 text-sm">Selesai!</h4>
                        <p className="text-xs text-slate-500">Progress Anda telah disimpan.</p>
                    </div>
                 </div>
            </div>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
        
        .confetti-piece {
            position: absolute;
            width: 10px;
            height: 10px;
            top: -10px;
            opacity: 0;
            animation: fall 2.5s ease-out forwards;
        }
        @keyframes fall {
            0% { top: -10px; opacity: 1; transform: rotate(0deg); }
            100% { top: 100vh; opacity: 0; transform: rotate(720deg); }
        }
      `}</style>
    </div>
  );
};

export default LearningRoom;
