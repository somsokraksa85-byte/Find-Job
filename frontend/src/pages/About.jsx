import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, FileText, MessageSquare, Search } from "lucide-react";
import mony from "../assets/image/MONY.jpg";
import raksa from "../assets/image/raksa.jpg";
import CountUp from "../components/CountUp";
import { useAuth } from "../context/AuthContext";
import { jobs } from "../services/api";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Search,
    title: "ស្វែងរកងាយស្រួល",
    description: "ត្រងការងារតាមប្រភេទ ទីតាំង បទពិសោធន៍ និងប្រាក់ខែ។",
  },
  {
    icon: FileText,
    title: "ដាក់ពាក្យតាមអនឡាញ",
    description: "រក្សាទុក CV ម្តង រួចប្រើវាដាក់ពាក្យបានច្រើនការងារ។",
  },
  {
    icon: MessageSquare,
    title: "ផ្ញើសារដោយផ្ទាល់",
    description: "សួរសំណួរទៅអ្នកដែលប្រកាសការងារ ដោយមិនបាច់រង់ចាំអ៊ីមែល។",
  },
  {
    icon: Bookmark,
    title: "តាមដានគ្រប់ជំហាន",
    description: "រក្សាទុកការងារដែលចូលចិត្ត និងមើលស្ថានភាពពាក្យសុំរបស់អ្នក។",
  },
];

const team = [
  {
    name: "MO NY",
    role: "លោកគ្រូបង្រៀន",
    bio: "អ្នកដឹកនាំដែលមានចក្ខុវិស័យវែងឆ្ងាយក្នុងការបង្កើតបច្ចេកវិទ្យាស្វែងរកការងារសម័យទំនើប។",
    avatar: mony,
  },
  {
    name: "សោម សុខរក្សា",
    role: "ជាអ្នកបង្កើតប្រព័ន្ធ",
    bio: "អ្នកបង្កើតប្រព័ន្ធបច្ចេកវិទ្យាដែលមានប្រសិទ្ធភាពខ្ពស់ និងបទពិសោធន៍ប្រើប្រាស់រលូន។",
    avatar: raksa,
  },
];

const About = () => {
  const { isAuthenticated } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    jobs
      .getStats()
      .then((res) => setStats(res.data?.data))
      .catch(() => {});
  }, []);

  return (
    <div>
      <section className="-mt-16 md:-mt-20 pt-16 md:pt-20 bg-[#1b1340] text-white">
        <div className="page-width py-14 md:py-24">
          <h1 className="text-3xl md:text-5xl font-bold leading-[1.4] max-w-3xl">
            Orkas មានន័យថា <span className="text-[#ffc629]">ឱកាស</span>
          </h1>
          <p className="mt-5 text-white/80 md:text-lg leading-relaxed max-w-2xl">
            យើងជួយភ្ជាប់អ្នកស្វែងរកការងារ ជាមួយក្រុមហ៊ុននៅកម្ពុជា ដោយផ្ទាល់ និងងាយស្រួល។
            មិនថាអ្នកទើបចាប់ផ្តើមអាជីព ឬកំពុងស្វែងរកជំហានបន្ទាប់។
          </p>
          {stats && (
            <dl className="mt-10 flex flex-wrap gap-x-14 gap-y-6">
              {[
                ["ការងារកំពុងជ្រើសរើស", stats.total_jobs],
                ["ក្រុមហ៊ុន", stats.total_companies],
                ["ពាក្យសុំបានផ្ញើ", stats.total_applications],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-sm text-white/70">{label}</dt>
                  <dd className="text-4xl font-bold">
                    <CountUp to={Number(value) || 0} duration={1.2} separator="," />
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <section className="page-width py-14 md:py-20">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900">អ្វីដែលអ្នកអាចធ្វើបាន</h2>
        <div className="grid sm:grid-cols-2 gap-x-12 gap-y-10 mt-10">
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex gap-5">
              <Icon className="w-7 h-7 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                <p className="mt-1 text-slate-600 leading-relaxed">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white border-y border-slate-200">
        <div className="page-width py-14 md:py-20">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">ក្រុមការងារ</h2>
          <div className="grid sm:grid-cols-2 gap-8 mt-10">
            {team.map((member) => (
              <div key={member.name} className="flex items-start gap-5">
                <img
                  src={member.avatar}
                  alt={member.name}
                  className="w-24 h-24 md:w-32 md:h-32 rounded-2xl object-cover shrink-0"
                />
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{member.name}</h3>
                  <p className="text-sm font-semibold text-blue-600">{member.role}</p>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-width py-14 md:py-20 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 leading-snug">ត្រៀមខ្លួនរួចហើយឬនៅ?</h2>
        <div className="flex gap-3">
          <Button asChild size="xl" className="h-12 px-7 flex-1 sm:flex-none">
            <Link to="/jobs">ស្វែងរកការងារ</Link>
          </Button>
          {!isAuthenticated && (
            <Button asChild size="xl" variant="outline" className="h-12 px-7 flex-1 sm:flex-none">
              <Link to="/register">បង្កើតគណនី</Link>
            </Button>
          )}
        </div>
      </section>
    </div>
  );
};

export default About;
