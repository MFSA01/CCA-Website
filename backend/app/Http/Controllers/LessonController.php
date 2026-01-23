<?php

namespace App\Http\Controllers;

use App\Models\Lesson;
use App\Models\Course;
use Illuminate\Http\Request;

class LessonController extends Controller
{
    public function complete(Request $request, $id)
    {
        $user = $request->user();
        $lesson = Lesson::findOrFail($id);
        $courseId = $lesson->course_id;

        // 1. Simpan status selesai ke tabel pivot (lesson_user)
        // syncWithoutDetaching mencegah error jika diklik berkali-kali
        $user->completedLessons()->syncWithoutDetaching($id);

        // 2. Hitung Ulang Persentase Progress Course
        $totalLessons = Lesson::where('course_id', $courseId)->count();
        
        // Hitung jumlah lesson yang sudah user selesaikan di course ini
        $completedCount = $user->completedLessons()
                               ->where('course_id', $courseId)
                               ->count();

        // Kalkulasi persen
        $percent = $totalLessons > 0 ? round(($completedCount / $totalLessons) * 100) : 0;
        
        // Pastikan tidak lebih dari 100%
        $percent = min($percent, 100);

        // 3. Update progress di tabel pivot course_user (Dashboard User & Admin)
        $user->courses()->updateExistingPivot($courseId, [
            'progress_percent' => $percent,
            'updated_at' => now() // Update 'lastAccessed'
        ]);

        return response()->json([
            'message' => 'Progress updated',
            'progress' => $percent,
            'lesson_id' => $id
        ]);
    }
}