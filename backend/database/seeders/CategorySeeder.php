<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        // Remove truncate
        // DB::table('categories')->truncate();

        $categories = [
            'Information Technology' => 'Jobs in software development, IT support, and technology',
            'Marketing & Advertising' => 'Jobs in marketing, advertising, and brand management',
            'Finance & Accounting' => 'Jobs in finance, accounting, and banking',
            'Healthcare' => 'Jobs in healthcare, medical, and wellness',
            'Education' => 'Jobs in teaching, training, and education',
            'Engineering' => 'Jobs in engineering and technical fields',
            'Sales' => 'Jobs in sales and business development',
            'Human Resources' => 'Jobs in HR, recruitment, and people management',
            'Design & Creative' => 'Jobs in design, creative arts, and media',
            'Customer Service' => 'Jobs in customer support and client services',
        ];

        foreach ($categories as $name => $description) {
            DB::table('categories')->updateOrInsert(
                ['name' => $name],
                [
                    'slug' => Str::slug($name),
                    'description' => $description,
                    'status' => 'active',
                    'updated_at' => now(),
                ]
            );
        }
    }
}
