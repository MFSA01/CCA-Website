<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Course;
use App\Models\Lesson;

class CourseSeeder extends Seeder
{
    public function run()
    {
        // Course 1
        $c1 = Course::create([
            'title' => 'Fullstack Web Mastery',
            'category' => 'Web Dev',
            'level' => 'Intermediate',
            'duration' => '12 Minggu',
            'price' => 'Rp 4.500.000',
            'description' => 'Kuasai MERN Stack dari nol.'
        ]);
        Lesson::create(['course_id' => $c1->id, 'title' => 'Intro to HTML', 'content' => '<p>Materi 1...</p>', 'duration' => '10 min']);
        Lesson::create(['course_id' => $c1->id, 'title' => 'CSS Basics', 'content' => '<p>Materi 2...</p>', 'duration' => '15 min']);

        // Course 2
        $c2 = Course::create([
            'title' => 'Data Science Zero to Hero',
            'category' => 'Data Science',
            'level' => 'Beginner',
            'duration' => '16 Minggu',
            'price' => 'Rp 5.200.000',
            'description' => 'Python dan ML dasar.'
        ]);
        Lesson::create(['course_id' => $c2->id, 'title' => 'Install Python', 'content' => '<p>Install Python...</p>', 'duration' => '5 min']);

        // Course 3
        $c3 = Course::create([
            'title' => 'Creative Multimedia Pro',
            'category' => 'Multimedia',
            'level' => 'Beginner',
            'duration' => '8 Minggu',
            'price' => 'Rp 3.000.000',
            'description' => 'Bootcamp intensif editing video.'
        ]);
        Lesson::create(['course_id' => $c3->id, 'title' => 'Intro Premiere Pro', 'content' => '<p>Interface...</p>', 'duration' => '20 min']);
    }
}