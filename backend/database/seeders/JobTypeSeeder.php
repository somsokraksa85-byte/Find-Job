<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class JobTypeSeeder extends Seeder
{
    public function run(): void
    {
        // Remove truncate
        // DB::table('job_types')->truncate();

        $jobTypes = [
            'Full-time',
            'Part-time',
            'Contract',
            'Freelance',
            'Internship',
            'Remote',
            'Temporary',
            'Volunteer',
        ];

        foreach ($jobTypes as $type) {
            DB::table('job_types')->updateOrInsert(
                ['name' => $type],
                ['updated_at' => now()]
            );
        }
    }
}
