<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Http\Request;

class CourseController extends Controller
{
        public function index()
    {
        $courses = Course::all();
        return response()->json(['data' => $courses]);
    }

    public function myCourses(Request $request)
    {
        $user = $request->user();

        $courses = $user->courses()->get();

        $courses->map(function ($course) use ($user) {
            
            $totalLessons = $course->lessons_count > 0 
                            ? $course->lessons_count 
                            : $course->lessons()->count();

            $completedCount = $user->completedLessons()
                ->where('course_id', $course->id)
                ->count();
            $percentage = ($totalLessons > 0) ? round(($completedCount / $totalLessons) * 100) : 0;
            $course->progress = $percentage;
            
            $course->setRelation('pivot', (object)[
                'progress_percent' => $percentage,
                'completed_lessons' => $completedCount,
                'total_lessons' => $totalLessons
            ]);

            return $course;
        });

        return response()->json(['data' => $courses]);
    }

    public function enroll(Request $request, $id)
    {
        $user = $request->user();
        $course = Course::findOrFail($id);

        if ($user->courses()->where('course_id', $id)->exists()) {
            return response()->json(['message' => 'Anda sudah terdaftar di kelas ini'], 400);
        }

        $user->courses()->attach($id);

        return response()->json([
            'message' => 'Berhasil mendaftar kelas',
            'data' => $course
        ]);
    }

    public function drop(Request $request, $id)
    {
        $user = $request->user();
        $user->courses()->detach($id);
        
        $lessonIds = Course::find($id)->lessons()->pluck('id');
        $user->completedLessons()->detach($lessonIds);

        return response()->json(['message' => 'Kelas berhasil dihapus.']);
    }

    public function resetProgress(Request $request, $id)
    {
        $user = $request->user();
        
        $lessonIds = Course::find($id)->lessons()->pluck('id');
        $user->completedLessons()->detach($lessonIds);

        return response()->json(['message' => 'Progress berhasil direset.']);
    }

    public function learn(Request $request, $id)
    {
        $user = $request->user();

        if (!$user->courses()->where('course_id', $id)->exists()) {
            return response()->json(['message' => 'Anda belum terdaftar.'], 403);
        }

        $course = Course::with(['lessons' => function($q) {
            $q->orderBy('id', 'asc');
        }])->findOrFail($id);

        $completedLessonIds = $user->completedLessons()
                                   ->where('course_id', $id)
                                   ->pluck('lessons.id')
                                   ->toArray();

        $course->lessons->each(function ($lesson) use ($completedLessonIds) {
            $lesson->is_completed = in_array($lesson->id, $completedLessonIds);
        });

        $courseData = $course->toArray();
        $courseData['modules'] = [
            [
                'id' => 'mod_default',
                'title' => 'Materi Pembelajaran',
                'lessons' => $course->lessons 
            ]
        ];
        
        $total = $course->lessons->count();
        $completed = count($completedLessonIds);
        $courseData['lessons_count'] = $total;
        $courseData['completed_lessons_count'] = $completed;
        $courseData['progress_percentage'] = $total > 0 ? round(($completed/$total)*100) : 0;

        unset($courseData['lessons']); 

        return response()->json($courseData);
    }

    public function completeLesson(Request $request, $id)
    {
        $user = $request->user();
        $user->completedLessons()->syncWithoutDetaching([$id]);

        return response()->json([
            'message' => 'Lesson completed',
            'progress' => 0 
        ]);
    }
}