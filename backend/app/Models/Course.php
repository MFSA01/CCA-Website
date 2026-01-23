<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Course extends Model
{
    use HasFactory;

    protected $fillable = [
        'title', 'category', 'level', 'duration', 
        'price', 'image', 'description'
    ];

    // Relasi: Satu Course punya banyak Lesson
    public function lessons()
    {
        return $this->hasMany(Lesson::class);
    }

    // Relasi: Course diambil oleh banyak User (Many-to-Many)
    public function users()
    {
        return $this->belongsToMany(User::class, 'course_user')
                    ->withPivot('progress_percent')
                    ->withTimestamps();
    }
    
    // (Opsional) Relasi ke Module jika nanti dipakai
    public function modules()
    {
        // Jika Anda belum membuat tabel modules, bisa direturn empty atau dikomentari dulu
        // Tapi untuk sekarang kita anggap Module itu logic di frontend atau grouping lesson saja
        // Agar controller 'learn' berjalan, kita perlu trik sedikit jika tidak ada tabel modules:
        // Kita pakai trik "Fake Relationship" atau pastikan Controller tidak memanggil 'modules' jika tabelnya tidak ada.
        
        // REVISI: Agar Controller learn() berjalan lancar tanpa tabel modules fisik:
        // Kita bisa membuat relasi hasMany ke Lesson, tapi kita sebut 'modules' untuk memancing eager loading, 
        // ATAU ubah Controller learn() agar tidak memanggil 'modules'.
        // SOLUSI TERBAIK SEMENTARA: Kita buat relasi ini mengarah ke Lesson juga (sebagai dummy module).
        return $this->hasMany(Lesson::class); 
    }
}