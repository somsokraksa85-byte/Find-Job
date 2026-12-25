import React from "react";
import mony from "@/assets/image/MONY.jpg";
import raksa from "@/assets/image/raksa.jpg";

const TEAM = [
  {
    name: "MO NY",
    role: "លោកគ្រូបង្រៀន",
    bio: "អ្នកដឹកនាំដែលមានចក្ខុវិស័យវែងឆ្ងាយ ក្នុងការបង្កើតបច្ចេកវិទ្យាស្វែងរកការងារសម័យទំនើប។",
    photo: mony,
  },
  {
    name: "សោមសុខរក្សា",
    role: "អ្នកបង្កើតប្រព័ន្ធ",
    bio: "អ្នកបង្កើតប្រព័ន្ធបច្ចេកវិទ្យាដែលមានប្រសិទ្ធភាពខ្ពស់ និងបទពិសោធន៍ប្រើប្រាស់រលូន។",
    photo: raksa,
  },
];

const Team = () => (
  <section className="py-10 md:py-20" aria-labelledby="team-title">
    <div className="page-width">
      <h2 id="team-title" className="text-[1.375rem] md:text-4xl font-bold leading-normal! text-slate-900">
        ក្រុមការងាររបស់យើង
      </h2>
      <p className="md:mt-1 text-[15px] md:text-lg text-slate-600">មនុស្សដែលនៅពីក្រោយ Orkas</p>
      <ul className="grid lg:grid-cols-2 gap-4 md:gap-6 mt-5 md:mt-9">
        {TEAM.map(({ name, role, bio, photo }) => (
          <li key={name} className="group sm:flex bg-white border border-slate-200 rounded-3xl overflow-hidden">
            <div className="sm:w-[44%] shrink-0 aspect-square overflow-hidden bg-slate-100">
              <img
                src={photo}
                alt={name}
                width="640"
                height="640"
                loading="lazy"
                className="size-full object-cover origin-bottom scale-[1.02] transition-transform duration-500 group-hover:scale-[1.06] motion-reduce:transition-none"
              />
            </div>
            <div className="p-5 md:p-8 self-center">
              <h3 className="text-2xl md:text-3xl font-bold leading-normal! text-slate-900">{name}</h3>
              <p className="mt-1 w-fit px-3 py-1 rounded-full bg-blue-100 text-sm font-bold text-blue-800">{role}</p>
              <p className="mt-4 text-slate-600 leading-relaxed">{bio}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default Team;
