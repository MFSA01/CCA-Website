<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Lesson;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function getUser(Request $request)
    {
        return response()->json($request->user()->load('courses'));
    }

    public function index()
    {
        $users = User::with(['courses' => function ($query) {
            $query->withCount('lessons');
        }])->orderBy('created_at', 'desc')->get();

        foreach ($users as $user) {
            $completedLessonIds = $user->completedLessons()->pluck('lesson_user.lesson_id')->toArray();

            foreach ($user->courses as $course) {
                $completedCount = Lesson::where('course_id', $course->id)
                    ->whereIn('id', $completedLessonIds)
                    ->count();

                $course->completed_lessons_count = $completedCount;
                
                $total = $course->lessons_count;
                $course->progress_percentage = $total > 0 ? round(($completedCount / $total) * 100) : 0;
            }
        }

        return response()->json(['data' => $users]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'required|in:admin,member',
            'foto' => 'nullable|image|max:2048',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $fotoPath = null;
        if ($request->hasFile('foto')) {
            $fotoPath = $request->file('foto')->store('profile-photos', 'public');
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'foto' => $fotoPath ? url('storage/'.$fotoPath) : null,
        ]);

        return response()->json([
            'message' => 'User created successfully',
            'data' => $user
        ], 201);
    }

    public function show($id)
    {
        $user = User::with('courses')->find($id);
        if (!$user) return response()->json(['message' => 'User not found'], 404);
        
        $completedLessonIds = $user->completedLessons()->pluck('lesson_user.lesson_id')->toArray();
        
        foreach ($user->courses as $course) {
             $course->lessons_count = Lesson::where('course_id', $course->id)->count();
             $course->completed_lessons_count = Lesson::where('course_id', $course->id)
                    ->whereIn('id', $completedLessonIds)
                    ->count();
        }

        return response()->json(['data' => $user]);
    }

    public function update(Request $request, $id)
    {
        $user = User::find($id);
        if (!$user) return response()->json(['message' => 'User not found'], 404);

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => ['required', 'email', Rule::unique('users')->ignore($user->id)],
            'role' => 'required|in:admin,member',
            'password' => 'nullable|string|min:8|confirmed',
            'foto' => 'nullable|image|max:2048',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $user->name = $request->name;
        $user->email = $request->email;
        $user->role = $request->role;

        if ($request->filled('password')) {
            $user->password = Hash::make($request->password);
        }

        if ($request->hasFile('foto')) {
            if ($user->foto && strpos($user->foto, 'storage/') !== false) {
                 $path = parse_url($user->foto, PHP_URL_PATH);
                 $exploded = explode('storage/', $path);
                 if(count($exploded) > 1) {
                     $relativePath = $exploded[1];
                     Storage::disk('public')->delete($relativePath);
                 }
            }
            
            $path = $request->file('foto')->store('profile-photos', 'public');
            $user->foto = url('storage/'.$path);
        }

        $user->save();

        return response()->json([
            'message' => 'User updated successfully',
            'data' => $user->load('courses')
        ]);
    }

    public function destroy($id)
    {
        $user = User::find($id);
        if (!$user) return response()->json(['message' => 'User not found'], 404);

        $user->delete();
        return response()->json(['message' => 'User deleted successfully']);
    }

    public function updateProfileInformation(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'foto' => ['nullable', 'image', 'max:1024'], 
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => $validator->errors()->first()], 422);
        }

        $user->name = $request->name;
        $user->email = $request->email;

        if ($request->hasFile('foto')) {
            $path = $request->file('foto')->store('profile-photos', 'public');
            $user->foto = url('storage/' . $path); 
        }

        $user->save();

        return response()->json($user);
    }

    public function updatePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required',
            'password' => 'required|min:8|confirmed',
        ]);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json(['message' => 'Password saat ini salah.'], 422);
        }

        $user->password = Hash::make($request->password);
        $user->save();

        return response()->json(['message' => 'Password berhasil diubah.']);
    }

    public function resetUserCourse(User $user, $courseId)
    {
        $user->courses()->updateExistingPivot($courseId, [
            'progress_percent' => 0
        ]);
        
        $lessonIds = Lesson::where('course_id', $courseId)->pluck('id');
        $user->completedLessons()->detach($lessonIds);

        return response()->json(['message' => 'Progress reset successful']);
    }

    public function dropUserCourse(User $user, $courseId)
    {
        $user->courses()->detach($courseId);
        
        $lessonIds = Lesson::where('course_id', $courseId)->pluck('id');
        $user->completedLessons()->detach($lessonIds);

        return response()->json(['message' => 'User removed from course']);
    }
}