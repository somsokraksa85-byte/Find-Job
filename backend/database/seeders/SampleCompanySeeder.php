<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\JobType;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Five made-up companies with five jobs each.
 * Online it only runs when SEED_SAMPLE_DATA=true (see docker/start.sh).
 * Safe to run again: existing companies and jobs are left as they are.
 * Run with: php artisan db:seed --class=SampleCompanySeeder
 */
class SampleCompanySeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {
            $categories = Category::pluck('id', 'slug');
            $types = JobType::pluck('id', 'name');
            $skills = Skill::pluck('id', 'name');

            foreach ($this->companies() as $c => $data) {
                $email = $data['key'] . '@jobportal.com';
                $user = User::firstOrCreate(['email' => $email], [
                    'name' => $data['name'] . ' HR',
                    // This code is public, so online nobody may know the password
                    'password' => app()->isLocal() ? 'password123' : Str::random(40),
                    'role' => 'employer',
                    'status' => 'active',
                ]);

                $logo = "companies/logos/{$data['key']}.svg";
                $cover = "companies/covers/{$data['key']}.png";
                foreach ([$logo, $cover] as $picture) {
                    if (!Storage::disk('public')->exists($picture)) {
                        Storage::disk('public')->put($picture, file_get_contents(__DIR__ . substr($picture, strlen('companies'))));
                    }
                }

                // An uploaded picture that a restart erased: show the one that belongs to the company again
                foreach (['logo' => $logo, 'cover_image' => $cover] as $field => $picture) {
                    $now = $user->company?->$field;
                    if ($now && !str_starts_with($now, 'http') && $now !== $picture && !Storage::disk('public')->exists($now)) {
                        $user->company->update([$field => $picture]);
                    }
                }

                // Online this runs at every start: only the lost pictures come back, not what an admin deleted
                if (app()->isProduction() && !$user->wasRecentlyCreated) {
                    continue;
                }

                $company = $user->company()->firstOrCreate([], [
                    'name' => $data['name'],
                    'logo' => $logo,
                    'cover_image' => $cover,
                    'description' => $data['about'],
                    'industry' => $data['industry'],
                    'company_size' => $data['size'],
                    'email' => $email,
                    'city' => $data['city'],
                    'province' => $data['city'],
                    'country' => 'កម្ពុជា',
                    'status' => 'approved',
                ]);

                foreach ($data['jobs'] as $j => $row) {
                    [$title, $category, $type, $level, $min, $max, $vacancies, $about, $duties, $needs, $jobSkills] = $row;

                    $job = $company->jobs()->firstOrNew(['title' => $title]);
                    if ($job->exists) {
                        continue;
                    }

                    $job->fill([
                        'category_id' => $categories[$category],
                        'job_type_id' => $types[$type],
                        'description' => $about,
                        'responsibilities' => $this->bullets($duties),
                        'requirements' => $this->bullets($needs),
                        'salary_min' => $min,
                        'salary_max' => $max,
                        'salary_type' => 'monthly',
                        'location' => $data['city'],
                        'experience_level' => $level,
                        'education' => $level === 'entry' ? 'វិទ្យាល័យ' : 'បរិញ្ញាបត្រ',
                        'deadline' => today()->addDays(30 + $j * 7),
                        'vacancies' => $vacancies,
                        'status' => 'published',
                        'is_featured' => $j === 0,
                    ]);
                    // Spread the dates so that the newest jobs come from different companies
                    $job->created_at = now()->subHours(($j * 5 + $c) * 3 + 1);
                    $job->save();
                    $job->skills()->sync(array_map(fn ($name) => $skills[$name], $jobSkills));
                }
            }
        });
    }

    private function bullets(array $lines): string
    {
        return implode("\n", array_map(fn ($line) => '• ' . $line, $lines));
    }

    /** Job rows: title, category, type, level, min, max, vacancies, about, duties, needs, skills */
    private function companies(): array
    {
        return [
            [
                'key' => 'domrey-tech', 'name' => 'Domrey Tech', 'industry' => 'បច្ចេកវិទ្យា', 'size' => '51-200', 'city' => 'ភ្នំពេញ',
                'about' => 'Domrey Tech បង្កើតគេហទំព័រ និងកម្មវិធីទូរស័ព្ទសម្រាប់អាជីវកម្មនៅកម្ពុជា។ យើងជាក្រុមវ័យក្មេងដែលចូលចិត្តរៀន និងជួយគ្នាទៅវិញទៅមក។',
                'jobs' => [
                    ['Frontend Developer (React)', 'information-technology', 'Full-time', 'mid', 700, 1200, 2,
                        'បង្កើតផ្ទៃគេហទំព័រដែលលឿន ស្អាត និងងាយប្រើសម្រាប់អតិថិជនរបស់យើង។',
                        ['សរសេរ និងថែទាំផ្ទៃកម្មវិធីដោយប្រើ React', 'ធ្វើការជាមួយអ្នករចនា និងក្រុម Backend', 'ពិនិត្យ និងកែលម្អល្បឿនគេហទំព័រ'],
                        ['មានបទពិសោធន៍ React យ៉ាងតិច ២ ឆ្នាំ', 'យល់ច្បាស់អំពី HTML, CSS និង JavaScript', 'ចេះប្រើ Git'],
                        ['React', 'JavaScript', 'Tailwind CSS', 'Git']],
                    ['Backend Developer (Laravel)', 'information-technology', 'Full-time', 'senior', 1000, 1800, 1,
                        'រចនា និងបង្កើត API ដែលមានសុវត្ថិភាព និងដំណើរការល្អសម្រាប់ផលិតផលរបស់យើង។',
                        ['បង្កើត និងថែទាំ REST API ដោយ Laravel', 'រចនាមូលដ្ឋានទិន្នន័យ PostgreSQL', 'ពិនិត្យកូដ និងណែនាំសមាជិកថ្មី'],
                        ['មានបទពិសោធន៍ Laravel យ៉ាងតិច ៤ ឆ្នាំ', 'ចេះ PostgreSQL ឬ MySQL បានល្អ', 'ធ្លាប់សរសេរតេស្តស្វ័យប្រវត្តិ'],
                        ['PHP', 'Laravel', 'PostgreSQL', 'REST API']],
                    ['UI/UX Designer', 'design-creative', 'Full-time', 'junior', 450, 750, 1,
                        'រចនាបទពិសោធន៍អ្នកប្រើប្រាស់ដែលសាមញ្ញ និងទាក់ទាញសម្រាប់គេហទំព័រ និងកម្មវិធីទូរស័ព្ទ។',
                        ['គូរ Wireframe និង Prototype ក្នុង Figma', 'សាកល្បងការរចនាជាមួយអ្នកប្រើប្រាស់', 'រក្សារចនាប័ទ្មឱ្យស្របគ្នា'],
                        ['មាន Portfolio សម្រាប់បង្ហាញ', 'ចេះប្រើ Figma បានល្អ', 'មានបទពិសោធន៍ ១ ឆ្នាំឡើងទៅ'],
                        ['Figma', 'UI/UX Design', 'Web Design']],
                    ['Mobile App Developer', 'information-technology', 'Remote', 'mid', 800, 1400, 1,
                        'បង្កើតកម្មវិធីទូរស័ព្ទសម្រាប់ iOS និង Android ដោយអាចធ្វើការពីផ្ទះបាន។',
                        ['បង្កើតមុខងារថ្មីសម្រាប់កម្មវិធីទូរស័ព្ទ', 'ភ្ជាប់កម្មវិធីជាមួយ API', 'ដោះស្រាយបញ្ហាដែលអ្នកប្រើប្រាស់រាយការណ៍'],
                        ['ធ្លាប់បង្កើតកម្មវិធីទូរស័ព្ទយ៉ាងតិច ១', 'ចេះ TypeScript ឬ JavaScript', 'មានអ៊ីនធឺណិតល្អសម្រាប់ធ្វើការពីចម្ងាយ'],
                        ['TypeScript', 'React', 'Mobile App Design', 'REST API']],
                    ['IT Support Intern', 'information-technology', 'Internship', 'entry', 150, 250, 3,
                        'ឱកាសល្អសម្រាប់និស្សិតដែលចង់រៀនការងារ IT ពិតប្រាកដជាមួយក្រុមដែលមានបទពិសោធន៍។',
                        ['ជួយដំឡើងកុំព្យូទ័រ និងកម្មវិធី', 'ដោះស្រាយបញ្ហាបច្ចេកទេសសាមញ្ញ', 'កត់ត្រាបញ្ហា និងដំណោះស្រាយ'],
                        ['កំពុងសិក្សាផ្នែក IT', 'ចូលចិត្តរៀន និងជួយអ្នកដទៃ', 'អាចធ្វើការយ៉ាងតិច ៣ ខែ'],
                        ['Linux', 'Git']],
                ],
            ],
            [
                'key' => 'bopha-care', 'name' => 'Bopha Care', 'industry' => 'សុខាភិបាល', 'size' => '201-500', 'city' => 'ភ្នំពេញ',
                'about' => 'Bopha Care ជាមន្ទីរសម្រាកព្យាបាលដែលផ្តល់សេវាថែទាំសុខភាពសម្រាប់គ្រួសារ ដោយយកចិត្តទុកដាក់ និងគោរពអ្នកជំងឺគ្រប់រូប។',
                'jobs' => [
                    ['Registered Nurse', 'healthcare', 'Full-time', 'junior', 400, 650, 5,
                        'ថែទាំអ្នកជំងឺប្រចាំថ្ងៃ និងធ្វើការជិតស្និទ្ធជាមួយក្រុមវេជ្ជបណ្ឌិត។',
                        ['តាមដាន និងកត់ត្រាស្ថានភាពអ្នកជំងឺ', 'ផ្តល់ថ្នាំតាមវេជ្ជបញ្ជា', 'ណែនាំអ្នកជំងឺ និងគ្រួសារអំពីការថែទាំ'],
                        ['បរិញ្ញាបត្រគិលានុបដ្ឋាក', 'មានអាជ្ញាប័ណ្ណប្រកបវិជ្ជាជីវៈ', 'អាចធ្វើការតាមវេន'], []],
                    ['Pharmacist', 'healthcare', 'Full-time', 'mid', 600, 950, 2,
                        'គ្រប់គ្រងឱសថស្ថាន និងផ្តល់ប្រឹក្សាអំពីការប្រើថ្នាំឱ្យបានត្រឹមត្រូវ។',
                        ['ពិនិត្យ និងចែកថ្នាំតាមវេជ្ជបញ្ជា', 'គ្រប់គ្រងស្តុក និងកាលបរិច្ឆេទផុតកំណត់', 'ពន្យល់អ្នកជំងឺអំពីរបៀបប្រើថ្នាំ'],
                        ['បរិញ្ញាបត្រឱសថសាស្ត្រ', 'មានបទពិសោធន៍ ២ ឆ្នាំឡើងទៅ', 'យកចិត្តទុកដាក់លើព័ត៌មានលម្អិត'], []],
                    ['Clinic Receptionist', 'customer-service', 'Full-time', 'entry', 250, 380, 2,
                        'ទទួលស្វាគមន៍អ្នកជំងឺ និងជួយឱ្យការណាត់ជួបដំណើរការរលូន។',
                        ['ចុះឈ្មោះអ្នកជំងឺ និងរៀបចំការណាត់ជួប', 'ឆ្លើយទូរស័ព្ទ និងសារ', 'ទទួលការបង់ប្រាក់ និងចេញវិក្កយបត្រ'],
                        ['រួសរាយ និងអត់ធ្មត់', 'ចេះប្រើកុំព្យូទ័រមូលដ្ឋាន', 'និយាយភាសាអង់គ្លេសបានជាគុណសម្បត្តិ'], []],
                    ['HR Officer', 'human-resources', 'Full-time', 'junior', 450, 650, 1,
                        'ជួយជ្រើសរើស និងថែទាំបុគ្គលិកដែលជាបេះដូងរបស់មន្ទីរសម្រាកព្យាបាល។',
                        ['ប្រកាសការងារ និងរៀបចំការសម្ភាសន៍', 'គ្រប់គ្រងឯកសារ និងវត្តមានបុគ្គលិក', 'រៀបចំការបណ្តុះបណ្តាលបុគ្គលិកថ្មី'],
                        ['បរិញ្ញាបត្រគ្រប់គ្រង ឬពាក់ព័ន្ធ', 'យល់ដឹងអំពីច្បាប់ការងារកម្ពុជា', 'រក្សាការសម្ងាត់បានល្អ'], []],
                    ['Health Education Trainer', 'education', 'Part-time', 'mid', 300, 500, 2,
                        'បង្រៀនសហគមន៍ និងសាលារៀនអំពីអនាម័យ អាហារូបត្ថម្ភ និងការការពារជំងឺ។',
                        ['រៀបចំមេរៀន និងសម្ភារៈបង្រៀន', 'ចុះបណ្តុះបណ្តាលតាមសហគមន៍', 'រាយការណ៍លទ្ធផលរៀងរាល់ខែ'],
                        ['មានចំណេះដឹងផ្នែកសុខភាពសាធារណៈ', 'មានទំនុកចិត្តក្នុងការនិយាយជាសាធារណៈ', 'អាចធ្វើដំណើរបាន'], ['Presentation Design']],
                ],
            ],
            [
                'key' => 'prasat-build', 'name' => 'Prasat Build', 'industry' => 'សំណង់ និងវិស្វកម្ម', 'size' => '501-1000', 'city' => 'សៀមរាប',
                'about' => 'Prasat Build សាងសង់ផ្ទះ អគារ និងសាលារៀន ដោយផ្តោតលើគុណភាព សុវត្ថិភាព និងការគោរពពេលវេលា។',
                'jobs' => [
                    ['Civil Engineer', 'engineering', 'Full-time', 'mid', 800, 1300, 2,
                        'ដឹកនាំការងារបច្ចេកទេសនៅការដ្ឋាន ចាប់ពីគម្រោងរហូតដល់បញ្ចប់។',
                        ['ពិនិត្យប្លង់ និងគណនារចនាសម្ព័ន្ធ', 'តាមដានគុណភាពសំណង់', 'សម្របសម្រួលជាមួយអ្នកម៉ៅការ'],
                        ['បរិញ្ញាបត្រវិស្វកម្មសំណង់ស៊ីវិល', 'មានបទពិសោធន៍ការដ្ឋាន ៣ ឆ្នាំ', 'ចេះប្រើ AutoCAD'], []],
                    ['Site Safety Officer', 'engineering', 'Contract', 'junior', 500, 750, 2,
                        'ធានាថាកម្មករគ្រប់រូបត្រឡប់ទៅផ្ទះវិញដោយសុវត្ថិភាពជារៀងរាល់ថ្ងៃ។',
                        ['ត្រួតពិនិត្យសុវត្ថិភាពការដ្ឋានប្រចាំថ្ងៃ', 'បណ្តុះបណ្តាលកម្មករអំពីសុវត្ថិភាព', 'រាយការណ៍ និងស៊ើបអង្កេតឧប្បត្តិហេតុ'],
                        ['មានវិញ្ញាបនបត្រសុវត្ថិភាពការងារ', 'មានបទពិសោធន៍ ១ ឆ្នាំឡើងទៅ', 'ហ៊ាននិយាយ និងមានទំនួលខុសត្រូវ'], []],
                    ['3D Architectural Designer', 'design-creative', 'Full-time', 'mid', 600, 1000, 1,
                        'បង្កើតរូបភាព 3D ដែលជួយអតិថិជនមើលឃើញអគាររបស់ពួកគេមុនពេលសាងសង់។',
                        ['បង្កើតម៉ូដែល និងរូបភាព 3D', 'កែសម្រួលតាមមតិអតិថិជន', 'ធ្វើការជាមួយស្ថាបត្យករ និងវិស្វករ'],
                        ['មាន Portfolio 3D', 'ចេះប្រើ SketchUp ឬ 3ds Max', 'យល់ដឹងអំពីពន្លឺ និងសម្ភារៈ'], ['3D Artist', 'Graphic Design']],
                    ['Project Accountant', 'finance-accounting', 'Full-time', 'mid', 550, 850, 1,
                        'តាមដានថវិកា និងចំណាយរបស់គម្រោងសំណង់ឱ្យបានច្បាស់លាស់។',
                        ['កត់ត្រាចំណាយតាមគម្រោង', 'រៀបចំរបាយការណ៍ហិរញ្ញវត្ថុប្រចាំខែ', 'ពិនិត្យវិក្កយបត្រអ្នកផ្គត់ផ្គង់'],
                        ['បរិញ្ញាបត្រគណនេយ្យ', 'មានបទពិសោធន៍ ២ ឆ្នាំឡើងទៅ', 'ចេះប្រើ Excel បានល្អ'], []],
                    ['Property Sales Executive', 'sales', 'Full-time', 'entry', 300, 700, 4,
                        'ណែនាំផ្ទះ និងអគារថ្មីៗដល់អតិថិជន ដោយមានកម្រៃជើងសារបន្ថែម។',
                        ['ស្វែងរក និងជួបអតិថិជនថ្មី', 'នាំអតិថិជនទស្សនាគម្រោង', 'តាមដានរហូតដល់ចុះកិច្ចសន្យា'],
                        ['ចូលចិត្តជួប និងនិយាយជាមួយមនុស្ស', 'មានម៉ូតូផ្ទាល់ខ្លួន', 'មិនតម្រូវឱ្យមានបទពិសោធន៍'], []],
                ],
            ],
            [
                'key' => 'sovann-pay', 'name' => 'Sovann Pay', 'industry' => 'ហិរញ្ញវត្ថុ', 'size' => '201-500', 'city' => 'ភ្នំពេញ',
                'about' => 'Sovann Pay ជួយឱ្យប្រជាជន និងហាងតូចៗបង់ប្រាក់ និងទទួលប្រាក់តាមទូរស័ព្ទបានងាយស្រួល និងមានសុវត្ថិភាព។',
                'jobs' => [
                    ['Senior Accountant', 'finance-accounting', 'Full-time', 'senior', 900, 1500, 1,
                        'ដឹកនាំការងារគណនេយ្យ និងធានាថារបាយការណ៍ហិរញ្ញវត្ថុត្រឹមត្រូវ និងទាន់ពេល។',
                        ['បិទបញ្ជីប្រចាំខែ និងប្រចាំឆ្នាំ', 'រៀបចំលិខិតប្រកាសពន្ធ', 'ណែនាំគណនេយ្យករក្នុងក្រុម'],
                        ['បរិញ្ញាបត្រគណនេយ្យ ឬហិរញ្ញវត្ថុ', 'មានបទពិសោធន៍ ៥ ឆ្នាំឡើងទៅ', 'យល់ច្បាស់អំពីពន្ធដារកម្ពុជា'], []],
                    ['Digital Marketing Specialist', 'marketing-advertising', 'Full-time', 'mid', 600, 950, 2,
                        'ធ្វើឱ្យមនុស្សកាន់តែច្រើនស្គាល់ និងទុកចិត្ត Sovann Pay តាមបណ្តាញសង្គម។',
                        ['រៀបចំយុទ្ធនាការផ្សាយពាណិជ្ជកម្មអនឡាញ', 'បង្កើតមាតិកាសម្រាប់បណ្តាញសង្គម', 'វិភាគលទ្ធផល និងកែលម្អ'],
                        ['មានបទពិសោធន៍ Digital Marketing ២ ឆ្នាំ', 'សរសេរភាសាខ្មែរបានល្អ', 'ចេះវិភាគទិន្នន័យ'], ['Banner Design', 'Video Editing']],
                    ['Customer Support Agent', 'customer-service', 'Full-time', 'entry', 280, 420, 6,
                        'ជួយអតិថិជនដោះស្រាយសំណួរ និងបញ្ហាអំពីការបង់ប្រាក់ដោយរួសរាយ។',
                        ['ឆ្លើយសំណួរតាមទូរស័ព្ទ និងសារ', 'កត់ត្រា និងតាមដានបញ្ហា', 'បញ្ជូនបញ្ហាស្មុគស្មាញទៅក្រុមបច្ចេកទេស'],
                        ['និយាយច្បាស់ និងអត់ធ្មត់', 'អាចធ្វើការតាមវេន', 'មិនតម្រូវឱ្យមានបទពិសោធន៍'], []],
                    ['DevOps Engineer', 'information-technology', 'Full-time', 'senior', 1300, 2200, 1,
                        'ថែទាំប្រព័ន្ធបង់ប្រាក់ឱ្យដំណើរការ ២៤ ម៉ោង ប្រកបដោយសុវត្ថិភាព។',
                        ['គ្រប់គ្រងម៉ាស៊ីនមេ និង Cloud', 'បង្កើតប្រព័ន្ធដាក់ឱ្យប្រើប្រាស់ស្វ័យប្រវត្តិ', 'តាមដាន និងឆ្លើយតបពេលមានបញ្ហា'],
                        ['មានបទពិសោធន៍ DevOps ៤ ឆ្នាំ', 'ចេះ Docker និង Linux បានល្អ', 'យល់ដឹងអំពីសុវត្ថិភាពប្រព័ន្ធ'], ['Docker', 'Linux', 'AWS', 'CI/CD']],
                    ['Merchant Sales Officer', 'sales', 'Full-time', 'junior', 350, 700, 5,
                        'ចុះជួបម្ចាស់ហាង និងជួយពួកគេចាប់ផ្តើមទទួលប្រាក់តាមទូរស័ព្ទ។',
                        ['ស្វែងរកហាងថ្មីៗក្នុងតំបន់', 'បង្ហាញរបៀបប្រើកម្មវិធី', 'ថែរក្សាទំនាក់ទំនងជាមួយម្ចាស់ហាង'],
                        ['មានបទពិសោធន៍លក់ ១ ឆ្នាំ', 'ចូលចិត្តការងារក្រៅការិយាល័យ', 'មានម៉ូតូ និងប័ណ្ណបើកបរ'], []],
                ],
            ],
            [
                'key' => 'tonle-stay', 'name' => 'Tonle Stay', 'industry' => 'សណ្ឋាគារ និងទេសចរណ៍', 'size' => '51-200', 'city' => 'កំពត',
                'about' => 'Tonle Stay ជារមណីយដ្ឋានក្បែរមាត់ទឹកនៅកំពត ដែលស្វាគមន៍ភ្ញៀវដោយបដិសណ្ឋារកិច្ចខ្មែរដ៏កក់ក្តៅ។',
                'jobs' => [
                    ['Guest Relations Officer', 'customer-service', 'Full-time', 'junior', 350, 550, 2,
                        'ធ្វើឱ្យភ្ញៀវគ្រប់រូបមានអារម្មណ៍កក់ក្តៅចាប់ពីពេលមកដល់រហូតដល់ត្រឡប់ទៅវិញ។',
                        ['ទទួលស្វាគមន៍ និងចុះឈ្មោះភ្ញៀវ', 'ណែនាំកន្លែងកម្សាន្ត និងដំណើរកម្សាន្ត', 'ដោះស្រាយសំណូមពររបស់ភ្ញៀវ'],
                        ['និយាយភាសាអង់គ្លេសបានល្អ', 'មានបទពិសោធន៍សណ្ឋាគារ ១ ឆ្នាំ', 'រួសរាយ និងស្អាតបាត'], []],
                    ['Social Media Content Creator', 'marketing-advertising', 'Freelance', 'junior', 250, 450, 1,
                        'ថតរូប និងវីដេអូដែលបង្ហាញសម្រស់កំពត និងបទពិសោធន៍របស់ភ្ញៀវ។',
                        ['ថត និងកាត់តវីដេអូខ្លីៗ', 'រៀបចំកាលវិភាគបង្ហោះ', 'ឆ្លើយតបមតិយោបល់អ្នកតាមដាន'],
                        ['មានស្នាដៃសម្រាប់បង្ហាញ', 'ចេះកាត់តវីដេអូ', 'មានគំនិតច្នៃប្រឌិត'], ['Video Editing', 'Graphic Design']],
                    ['Hotel HR Coordinator', 'human-resources', 'Full-time', 'mid', 450, 700, 1,
                        'ជួយបង្កើតក្រុមការងារដែលរីករាយ និងផ្តល់សេវាល្អដល់ភ្ញៀវ។',
                        ['ជ្រើសរើសបុគ្គលិកតាមរដូវកាល', 'រៀបចំកាលវិភាគ និងប្រាក់ខែ', 'រៀបចំសកម្មភាពបុគ្គលិក'],
                        ['មានបទពិសោធន៍ធនធានមនុស្ស ២ ឆ្នាំ', 'ចេះប្រើ Excel', 'ទំនាក់ទំនងល្អ'], []],
                    ['English Trainer for Hotel Staff', 'education', 'Part-time', 'mid', 250, 450, 1,
                        'បង្រៀនភាសាអង់គ្លេសប្រចាំថ្ងៃដល់បុគ្គលិកសណ្ឋាគារ ៣ ដងក្នុងមួយសប្តាហ៍។',
                        ['រៀបចំមេរៀនសន្ទនាខ្លីៗ', 'វាយតម្លៃវឌ្ឍនភាពបុគ្គលិក', 'បង្កើតលំហាត់អនុវត្តជាមួយភ្ញៀវ'],
                        ['ភាសាអង់គ្លេសកម្រិតខ្ពស់', 'មានបទពិសោធន៍បង្រៀន ២ ឆ្នាំ', 'អាចស្នាក់នៅ ឬធ្វើដំណើរមកកំពត'], []],
                    ['Maintenance Technician', 'engineering', 'Full-time', 'entry', 280, 450, 2,
                        'ថែទាំបន្ទប់ ភ្លើង ទឹក និងម៉ាស៊ីនត្រជាក់ឱ្យដំណើរការល្អជានិច្ច។',
                        ['ជួសជុលប្រព័ន្ធភ្លើង និងទឹក', 'ពិនិត្យម៉ាស៊ីនត្រជាក់តាមកាលវិភាគ', 'ឆ្លើយតបរហ័សពេលភ្ញៀវត្រូវការជំនួយ'],
                        ['មានជំនាញអគ្គិសនី ឬទឹក', 'អាចធ្វើការចុងសប្តាហ៍', 'ប្រុងប្រយ័ត្នអំពីសុវត្ថិភាព'], []],
                ],
            ],
        ];
    }
}
