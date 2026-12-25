import React from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Link2, MessageSquareReply, Send, Star } from "lucide-react";
import Mascot from "@/components/common/Mascot";
import { Button } from "@/components/ui/button";
import { copyCompanyLink } from "@/lib/share";

const STEPS = [
  { icon: Send, title: "ចែករំលែកទំព័រ", text: "ផ្ញើតំណទៅបុគ្គលិក និងបេក្ខជនរបស់អ្នក", className: "bg-sky-100 text-sky-700" },
  { icon: Star, title: "ពួកគេវាយតម្លៃ", text: "ដាក់ផ្កាយ និងសរសេរមតិនៅលើទំព័រក្រុមហ៊ុន", className: "bg-amber-100 text-amber-700" },
  { icon: MessageSquareReply, title: "អ្នកឆ្លើយតប", text: "ចម្លើយល្អធ្វើឱ្យគេទុកចិត្តក្រុមហ៊ុនរបស់អ្នក", className: "bg-violet-100 text-violet-700" },
];

/** What a company sees before its first review: how to get one */
const NoReviews = ({ company, open }) => (
  <section className="bg-white border border-slate-200 rounded-3xl overflow-hidden">
    <div className="flex flex-col items-center px-5 pt-10 pb-9 text-center">
      <Mascot mood="sleepy" className="size-28" />
      <h2 className="mt-4 text-xl font-bold text-slate-900">មិនទាន់មានការវាយតម្លៃ</h2>
      <p className="mt-2 max-w-md leading-relaxed text-slate-600">
        ការវាយតម្លៃជួយឱ្យអ្នកស្វែងរកការងារស្គាល់ និងទុកចិត្តក្រុមហ៊ុនរបស់អ្នក។ សូមចែករំលែកទំព័ររបស់អ្នក ដើម្បីទទួលបានមតិដំបូង។
      </p>
      {open && (
        <div className="flex flex-wrap justify-center gap-2 mt-6">
          <Button className="h-11 px-5 rounded-xl" onClick={() => copyCompanyLink(company.id)}>
            <Link2 /> ចម្លងតំណ
          </Button>
          <Button asChild variant="outline" className="h-11 px-5 rounded-xl">
            <Link to={`/companies/${company.id}`} target="_blank">
              <ExternalLink /> មើលទំព័រ
            </Link>
          </Button>
        </div>
      )}
    </div>
    <ol className="grid md:grid-cols-3 border-t border-slate-200 divide-y md:divide-y-0 md:divide-x divide-slate-200 bg-slate-50/60">
      {STEPS.map(({ icon: Icon, title, text, className }, index) => (
        <li key={title} className="flex items-start gap-3.5 p-5 md:p-6">
          <span className={`size-11 shrink-0 grid place-items-center rounded-xl ${className}`}>
            <Icon className="size-5" />
          </span>
          <div>
            <p className="font-bold text-slate-900">
              {index + 1}. {title}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);

export default NoReviews;
