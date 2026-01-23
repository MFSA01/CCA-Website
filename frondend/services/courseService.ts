
import { Course, CourseDetail, Lesson, QuizContent } from '../types';
import { COURSES } from '../constants';

const BASE_URL = 'http://localhost:8000';
const API_URL = `${BASE_URL}/api`;

const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
    };
};

export const getCourseImageUrl = (imagePath: string | null) => {
    if (!imagePath) return 'https://via.placeholder.com/800x600?text=No+Image';
    if (imagePath.startsWith('http')) return imagePath;
    
    let cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
    if (cleanPath.startsWith('public/')) cleanPath = cleanPath.substring(7);
    
    if (!cleanPath.startsWith('storage/')) cleanPath = `storage/${cleanPath}`;
    
    return `${BASE_URL}/${cleanPath}`;
};

export const fetchPublicCourses = async (): Promise<Course[]> => {
    try {
        const response = await fetch(`${API_URL}/courses`, {
            headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) {
             throw new Error('API Unavailable'); 
        }

        const json = await response.json();
        const data = Array.isArray(json) ? json : (json.data || []);

        return data.map((item: any) => ({
            id: item.id.toString(),
            title: item.title,
            category: item.category,
            level: item.level,
            duration: item.duration,
            price: item.price,
            image: getCourseImageUrl(item.image),
            description: item.description,
            totalLessons: item.lessons_count || 0,
            completedLessons: 0,
            progress: 0
        }));
    } catch (error) {
        console.warn("Menggunakan data dummy (API tidak terhubung).");
        return COURSES;
    }
};

export const fetchMyCourses = async (): Promise<Course[]> => {
  try {
      const response = await fetch(`${API_URL}/my-courses`, {
          headers: getAuthHeaders()
      });

      if (!response.ok) {
          throw new Error(`Failed to fetch courses: ${response.status}`);
      }

      const json = await response.json();
      const data = Array.isArray(json) ? json : (json.data || []); 

      const mappedCourses = data.map((item: any) => ({
          id: item.id.toString(),
          title: item.title,
          category: item.category,
          level: item.level,
          duration: item.duration,
          price: item.price,
          image: getCourseImageUrl(item.image),
          description: item.description,
          totalLessons: item.lessons_count || 0, 
          completedLessons: item.completed_lessons_count || 0,
          progress: item.progress ?? item.pivot?.progress_percent ?? 0
      }));

      return mappedCourses;

  } catch (error) {
      console.warn("Menggunakan data dummy untuk Dashboard (API tidak terhubung).");
      return COURSES.map(c => ({
          ...c,
          progress: 0,
          completedLessons: 0,
          totalLessons: 12
      }));
  }
};

export const enrollCourse = async (courseId: string): Promise<boolean> => {
    try {
        const response = await fetch(`${API_URL}/courses/${courseId}/enroll`, {
            method: 'POST',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Gagal mendaftar kursus');
        }
        return true;
    } catch (error) {
        console.error("Enrollment error:", error);
        console.warn("Simulating successful enrollment");
        return true;
    }
};

export const fetchCourseContent = async (courseId: string): Promise<CourseDetail | null> => {
  try {
      const response = await fetch(`${API_URL}/courses/${courseId}/learn`, {
          headers: getAuthHeaders()
      });

      if (!response.ok) {
           if (response.status === 403) {
               alert("Akses Ditolak: Anda belum terdaftar di kelas ini.");
               return null;
           }
           throw new Error('Failed to fetch course content');
      }

      const data = await response.json();
      
      let modulesToUse = data.modules || [];
      
      if (modulesToUse.length === 0 && data.lessons) {
          modulesToUse = [{
              id: 'mod_default',
              title: 'Materi Pembelajaran',
              lessons: data.lessons
          }];
      }
      
      modulesToUse = modulesToUse.map((mod: any) => ({
          id: mod.id?.toString() || `mod_${Math.random()}`,
          title: mod.title || 'Materi',
          lessons: (mod.lessons || []).map((les: any) => {
              let parsedContent = les.content;
              if (les.type === 'quiz' && typeof les.content === 'string') {
                  try {
                      parsedContent = JSON.parse(les.content);
                  } catch (e) {
                      console.error("Failed to parse quiz content", e);
                  }
              }

              return {
                  id: les.id.toString(),
                  title: les.title,
                  type: les.type || 'text',
                  duration: les.duration || '10 min',
                  isCompleted: les.is_completed || false, 
                  content: parsedContent || '<p>Konten pelajaran belum tersedia.</p>'
              };
          })
      }));

      return {
          id: data.id.toString(),
          title: data.title,
          category: data.category,
          level: data.level,
          duration: data.duration,
          price: data.price,
          image: getCourseImageUrl(data.image),
          description: data.description,
          totalLessons: data.lessons_count || modulesToUse.flatMap((m: any) => m.lessons).length,
          completedLessons: data.completed_lessons_count || 0,
          progress: data.progress_percentage ?? 0,
          modules: modulesToUse
      };
  } catch (error) {
      console.warn("API Error, loading dummy content for Learning Room");
      const course = COURSES.find(c => c.id === courseId);
      if (!course) return null;

      return {
          ...course,
          totalLessons: 3,
          completedLessons: 0,
          progress: 0,
          modules: [
              {
                  id: 'mod_1',
                  title: 'Pengenalan',
                  lessons: [
                      { id: 'l_1', title: 'Selamat Datang', type: 'text', duration: '5 min', isCompleted: false, content: '<h1>Welcome</h1><p>Selamat datang di kursus ini.</p>' },
                      { id: 'l_2', title: 'Persiapan Tools', type: 'text', duration: '10 min', isCompleted: false, content: '<p>Silakan install software yang dibutuhkan.</p>' },
                  ]
              }
          ]
      };
  }
};

export const updateLessonProgress = async (courseId: string, lessonId: string): Promise<boolean> => {
  try {
      const response = await fetch(`${API_URL}/lessons/${lessonId}/complete`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ course_id: courseId })
      });

      return response.ok;
  } catch (error) {
      console.error("Error updating progress:", error);
      return true; 
  }
};

export const resetCourseProgress = async (courseId: string): Promise<boolean> => {
    try {
        const response = await fetch(`${API_URL}/courses/${courseId}/reset`, {
            method: 'POST',
            headers: getAuthHeaders()
        });
        
        if (!response.ok) throw new Error('Gagal reset');
        return true;
    } catch (error) {
        console.error("Error resetting progress:", error);
        return true; 
    }
};

export const dropCourse = async (courseId: string): Promise<boolean> => {
    try {
        const response = await fetch(`${API_URL}/courses/${courseId}/drop`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error(`Failed to drop course: ${response.status}`);
        }
        
        return true;
    } catch (error) {
         console.error("Error dropping course:", error);
         return true; 
    }
};


export const adminResetUserCourse = async (userId: string, courseId: string): Promise<boolean> => {
    try {
        const response = await fetch(`${API_URL}/admin/users/${userId}/courses/${courseId}/reset`, {
            method: 'POST',
            headers: getAuthHeaders()
        });
        return response.ok;
    } catch (error) { return false; }
};

export const adminDropUserCourse = async (userId: string, courseId: string): Promise<boolean> => {
    try {
        const response = await fetch(`${API_URL}/admin/users/${userId}/courses/${courseId}/drop`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        return response.ok;
    } catch (error) { return false; }
};
