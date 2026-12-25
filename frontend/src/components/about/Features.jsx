import React from "react";
import { BellRing, Check, FileText, MapPin, Search } from "lucide-react";

const Tile = ({ title, text, className = "", textClass = "text-slate-600", children }) => (
  <li className={`flex flex-col justify-between gap-6 rounded-3xl p-5 md:p-7 overflow-hidden ${className}`}>
    <div>
      <h3 className="text-lg md:text-2xl font-bold leading-normal!">{title}</h3>
      <p className={`mt-1 leading-relaxed max-w-md ${textClass}`}>{text}</p>
    </div>
    <div aria-hidden="true">{children}</div>
  </li>
);

const STEPS = ["បានផ្ញើ", "បានមើល", "សម្ភាសន៍"];

/** What the website can do, each with a small picture of it */
const Features = () => (
  <section className="bg-white border-y border-slate-200 py-10 md:py-20" aria-labelledby="features-title">
    <div className="page-width">
      <h2 id="features-title" className="text-[1.375rem] md:text-4xl font-bold leading-normal! text-slate-900">
        អ្វីៗដែលអ្នកត្រូវការ នៅកន្លែងតែមួយ
      </h2>
      <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 mt-5 md:mt-9">
        <Tile title="ស្វែងរកឱ្យចំតម្រូវការ" text="ត្រងតាមប្រភេទ ទីតាំង បទពិសោធន៍ និងប្រាក់ខែ។ លទ្ធផលប្តូរភ្លាមៗ ពេលអ្នកវាយ។" className="lg:col-span-2 bg-[#1b1340] text-white" textClass="text-white/75">
          <div className="max-w-lg">
            <div className="h-13 px-4 flex items-center gap-3 rounded-2xl bg-white text-slate-700">
              <Search className="size-5 text-blue-600" /> អ្នករចនា
              <span className="ml-auto inline-flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin className="size-4" /> ភ្នំពេញ
              </span>
            </div>
            <div className="flex flex-wrap gap-2 mt-3 text-sm font-semibold">
              <span className="h-9 px-4 inline-flex items-center gap-1.5 rounded-full bg-[#ffc629] text-[#1b1340]">
                <Check className="size-4" /> ចាប់ពី $500
              </span>
              <span className="h-9 px-4 inline-flex items-center rounded-full border border-white/25">ធ្វើការពីផ្ទះ</span>
              <span className="h-9 px-4 inline-flex items-center rounded-full border border-white/25">កម្រិតដំបូង</span>
            </div>
          </div>
        </Tile>

        <Tile title="ដាក់ CV តែម្តង" text="រក្សាទុក CV បានច្រើន ហើយជ្រើសរើសមួយជា CV មេ។" className="bg-[#ffc629] text-[#1b1340]" textClass="text-[#1b1340]/80">
          <div className="relative h-28">
            <div className="absolute inset-x-6 top-0 h-20 rounded-2xl bg-white/50 -rotate-2" />
            <div className="absolute inset-x-0 bottom-0 h-20 px-4 flex items-center gap-3 rounded-2xl bg-white">
              <span className="size-11 grid place-items-center rounded-xl bg-rose-100 text-rose-600">
                <FileText className="size-6" />
              </span>
              <span className="font-bold">CV របស់ខ្ញុំ.pdf</span>
              <Check className="ml-auto size-6 p-1 rounded-full bg-emerald-600 text-white" />
            </div>
          </div>
        </Tile>

        <Tile title="ជជែកដោយផ្ទាល់" text="សួរនិយោជកភ្លាមៗ ផ្ញើរូប និងឯកសារ ដោយមិនបាច់រង់ចាំអ៊ីមែល។" className="bg-blue-100 text-slate-900">
          <div className="space-y-2 text-sm font-semibold">
            <p className="w-fit max-w-[85%] px-4 py-2.5 rounded-2xl rounded-bl-md bg-white">សួស្តី! តើអ្នកអាចសម្ភាសន៍ថ្ងៃច័ន្ទបានទេ?</p>
            <p className="w-fit max-w-[85%] ml-auto px-4 py-2.5 rounded-2xl rounded-br-md bg-blue-600 text-white">បាន! អរគុណ</p>
          </div>
        </Tile>

        <Tile title="ដឹងគ្រប់ជំហាន" text="មើលថាពាក្យសុំរបស់អ្នកដល់ណាហើយ និងថ្ងៃណាត់សម្ភាសន៍។" className="bg-slate-100 text-slate-900">
          <div className="flex">
            {STEPS.map((step, index) => (
              <div key={step} className="relative flex-1 text-center text-sm font-semibold">
                {index > 0 && <span className="absolute right-1/2 top-4 w-full h-0.5 bg-emerald-600" />}
                <span className={`relative mx-auto size-8 grid place-items-center rounded-full text-white ${index === 2 ? "bg-blue-600 ring-4 ring-blue-200" : "bg-emerald-600"}`}>
                  {index === 2 ? "3" : <Check className="size-4" />}
                </span>
                <span className="block mt-2">{step}</span>
              </div>
            ))}
          </div>
        </Tile>

        <Tile title="មិនខកខានការងារថ្មី" text="តាមដានក្រុមហ៊ុនដែលអ្នកចូលចិត្ត ហើយទទួលដំណឹងពេលមានការងារថ្មី។" className="md:max-lg:col-span-2 border border-slate-200 bg-white text-slate-900">
          <div className="p-3.5 flex items-center gap-3 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="relative size-11 shrink-0 grid place-items-center rounded-xl bg-[#1b1340] text-[#ffc629]">
              <BellRing className="size-5" />
              <span className="absolute -top-1 -right-1 size-3.5 rounded-full bg-rose-500 ring-2 ring-white" />
            </span>
            <span className="min-w-0 text-sm">
              <b className="block">ការងារថ្មី</b>
              <span className="text-slate-600">ក្រុមហ៊ុនដែលអ្នកតាមដាន ទើបប្រកាស</span>
            </span>
          </div>
        </Tile>
      </ul>
    </div>
  </section>
);

export default Features;
