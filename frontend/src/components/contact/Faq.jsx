import React from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { Accordion } from "radix-ui";

const QUESTIONS = [
  { ask: "តើខ្ញុំត្រូវមានគណនី ដើម្បីដាក់ពាក្យទេ?", answer: "អ្នកអាចមើលការងារទាំងអស់ដោយមិនបាច់មានគណនី។ ពេលចង់ដាក់ពាក្យ រក្សាទុកការងារ ឬផ្ញើសារ ទើបត្រូវចូលគណនី។", to: "/jobs", link: "មើលការងារ" },
  { ask: "តើ CV ត្រូវជាឯកសារប្រភេទអ្វី?", answer: "PDF ឬ Word។ អ្នកអាចរក្សាទុក CV បានច្រើន ហើយអាចដាក់ពាក្យដោយមិនភ្ជាប់ CV ក៏បាន។" },
  { ask: "ធ្វើដូចម្តេចដើម្បីប្រកាសការងារ?", answer: "បង្កើតគណនីជា «និយោជក» បំពេញព័ត៌មានក្រុមហ៊ុន រួចប្រកាសការងារពីផ្ទាំងគ្រប់គ្រង។ ក្រុមហ៊ុនថ្មីអាចត្រូវរង់ចាំការអនុម័តពីយើងសិន។" },
  { ask: "ខ្ញុំភ្លេចពាក្យសម្ងាត់ តើត្រូវធ្វើអ្វី?", answer: "បញ្ចូលអ៊ីមែលរបស់អ្នកនៅទំព័រភ្លេចពាក្យសម្ងាត់ ដើម្បីទទួលតំណសម្រាប់ប្តូរថ្មី។ បើមិនឃើញអ៊ីមែល សូមផ្ញើសារមកយើង។", to: "/forgot-password", link: "ប្តូរពាក្យសម្ងាត់" },
  { ask: "ខ្ញុំឃើញការងារគួរឱ្យសង្ស័យ តើត្រូវធ្វើអ្វី?", answer: "កុំផ្ញើប្រាក់ ឬពាក្យសម្ងាត់ឱ្យនរណាម្នាក់។ ចុចប៊ូតុងរាយការណ៍នៅលើទំព័រការងារនោះ ឬផ្ញើសារមកយើង។" },
];

const Faq = () => (
  <section className="bg-white border-t border-slate-200 py-10 md:py-20" aria-labelledby="faq-title">
    <div className="page-width grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-12 gap-y-5">
      <div>
        <h2 id="faq-title" className="text-[1.375rem] md:text-4xl font-bold leading-normal! text-slate-900">
          សំណួរដែលសួរញឹកញាប់
        </h2>
        <p className="mt-1 text-[15px] md:text-lg text-slate-600">ចម្លើយអាចនៅទីនេះរួចហើយ</p>
      </div>
      <Accordion.Root type="single" collapsible defaultValue="0" className="divide-y divide-slate-200 border-y border-slate-200">
        {QUESTIONS.map(({ ask, answer, to, link }, index) => (
          <Accordion.Item key={ask} value={String(index)}>
            <Accordion.Header>
              <Accordion.Trigger className="group w-full py-4 md:py-5 flex items-center justify-between gap-4 text-left md:text-lg font-bold leading-relaxed text-slate-900 hover:text-blue-700 cursor-pointer transition-colors rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-blue-400">
                {ask}
                <span className="size-9 shrink-0 grid place-items-center rounded-full bg-blue-100 text-blue-800 group-data-[state=open]:bg-[#1b1340] group-data-[state=open]:text-white transition-colors">
                  <Plus className="size-5 transition-transform duration-200 group-data-[state=open]:rotate-45" />
                </span>
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className="overflow-hidden data-open:animate-accordion-down data-closed:animate-accordion-up">
              <div className="pb-5 pr-12 text-slate-600 leading-relaxed">
                {answer}
                {to && (
                  <Link to={to} className="block w-fit mt-2 font-bold text-blue-700 hover:underline underline-offset-4">
                    {link}
                  </Link>
                )}
              </div>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </div>
  </section>
);

export default Faq;
