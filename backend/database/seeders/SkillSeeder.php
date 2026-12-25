<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SkillSeeder extends Seeder
{
    public function run(): void
    {
        // Remove the truncate line
        // DB::table('skills')->truncate(); // ← DELETE THIS LINE

        $skills = [
            // Programming Languages
            'PHP',
            'JavaScript',
            'Python',
            'Java',
            'C++',
            'C#',
            'Ruby',
            'Go',
            'Rust',
            'TypeScript',

            // Frontend Frameworks/Libraries
            'React',
            'Vue.js',
            'Angular',
            'Next.js',
            'Nuxt.js',
            'Svelte',
            'jQuery',
            'Bootstrap',
            'Tailwind CSS',
            'Material UI',

            // Backend Frameworks
            'Laravel',
            'Symfony',
            'Django',
            'Flask',
            'Spring Boot',
            'Express.js',
            'NestJS',
            'Ruby on Rails',
            'ASP.NET Core',
            'FastAPI',

            // Databases
            'MySQL',
            'PostgreSQL',
            'MongoDB',
            'SQLite',
            'Redis',
            'Elasticsearch',
            'Cassandra',
            'MariaDB',
            'Oracle SQL',
            'Microsoft SQL Server',

            // DevOps & Cloud
            'AWS',
            'Docker',
            'Kubernetes',
            'Terraform',
            'Ansible',
            'Jenkins',
            'GitLab CI/CD',
            'GitHub Actions',
            'Azure',
            'Google Cloud Platform',

            // Tools & Technologies
            'Git',
            'Linux',
            'Nginx',
            'Apache',
            'Node.js',
            'REST API',
            'GraphQL',
            'WebSocket',
            'JSON',
            'XML',

            // Methodologies
            'Agile',
            'Scrum',
            'Kanban',
            'DevOps',
            'CI/CD',
            'TDD',
            'BDD',
            'Microservices',
            'Serverless',
            'Clean Architecture',

            // Other Skills
            'HTML',
            'CSS',
            'Sass',
            'Less',
            'Webpack',
            'Vite',
            'Jest',
            'PHPUnit',
            'Cypress',
            'Selenium',

            // Design 
            'Figma',
            'Adobe XD',
            'Graphic Design',
            'UI/UX Design',
            'Web Design',
            'Mobile App Design',
            'Presentation Design',
            'Logo Design',
            'Banner Design',
            'Poster Design',
            'Brochure Design',
            'Flyer Design',
            'Packaging Design',
            'Illustration',
            'Motion Graphics',
            'Video Editing',
            'Art Director',
            'Creative Director',
            'Animator',
            '3D Artist',
            'Game Designer',
        ];

        // Use updateOrInsert to avoid duplicates
        foreach ($skills as $skill) {
            DB::table('skills')->updateOrInsert(
                ['name' => $skill],
                [
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }
    }
}
