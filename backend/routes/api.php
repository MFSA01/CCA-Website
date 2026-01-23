<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\CourseController; 

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    
    Route::get('/user', [UserController::class, 'getUser']);
    Route::put('/user/profile-information', [UserController::class, 'updateProfileInformation']);
    Route::post('/user/profile-information', [UserController::class, 'updateProfileInformation']); 
    Route::put('/user/password', [UserController::class, 'updatePassword']);

    Route::apiResource('users', UserController::class);

    Route::post('/admin/users/{user}/courses/{course}/reset', [UserController::class, 'resetUserCourse']);
    Route::delete('/admin/users/{user}/courses/{course}/drop', [UserController::class, 'dropUserCourse']);

    Route::get('/my-courses', [CourseController::class, 'myCourses']);
    Route::post('/courses/{id}/enroll', [CourseController::class, 'enroll']);
    Route::get('/courses/{id}/learn', [CourseController::class, 'learn']);
    Route::post('/courses/{id}/reset', [CourseController::class, 'resetProgress']);
    Route::delete('/courses/{id}/drop', [CourseController::class, 'drop']);
    Route::post('/lessons/{id}/complete', [CourseController::class, 'completeLesson']);
});