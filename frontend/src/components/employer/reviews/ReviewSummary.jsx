import React from "react";
import { MessageSquareReply, Smile, Sparkles, Clock } from "lucide-react";
import Panel from "@/components/overview/Panel";
import StatTile from "@/components/common/StatTile";
import Stars from "@/components/common/Stars";

const MONTH = 30 * 24 * 60 * 60 * 1000;
const percentOf = (part, all) => (all ? Math.round((part / all) * 100) : 0);

/** The rating, how many of each star (click to filter), and what needs attention */
const ReviewSummary = ({ reviews, stars, onStars, onWaiting }) => {
  const total = reviews.length;
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / total;
  const good = reviews.filter((review) => review.rating >= 4).length;
  const replied = reviews.filter((review) => review.reply).length;
  const age = (review) => Date.now() - new Date(review.created_at);
  const fresh = reviews.filter((review) => age(review) < MONTH).length;
  const before = reviews.filter((review) => age(review) >= MONTH && age(review) < 2 * MONTH).length;

  return (
    <div className="grid md:grid-cols-2 xl:grid-cols-[15rem_minmax(0,1fr)_minmax(0,1.1fr)] gap-4">
      <section className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[#1b1340] text-white text-center">
        <p className="text-sm font-medium text-white/75">ការវាយតម្លៃជាមធ្យម</p>
        <p className="mt-2 text-6xl font-bold leading-none">{average.toFixed(1)}</p>
        <div className="mt-4 [&_svg:not(.fill-amber-400)]:text-white/30">
          <Stars rating={average} className="size-6" />
        </div>
        <p className="mt-3 text-sm text-white/75">ពីមនុស្ស {total} នាក់</p>
      </section>

      <Panel title="ចំនួនផ្កាយ" note="ចុចលើជួរណាមួយ ដើម្បីមើលតែមតិទាំងនោះ">
        <ul className="-mx-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = reviews.filter((review) => review.rating === star).length;
            const open = stars === String(star);
            return (
              <li key={star}>
                <button
                  type="button"
                  aria-pressed={open}
                  aria-label={`${star} ផ្កាយ៖ ${count} មតិ`}
                  onClick={() => onStars(open ? "" : String(star))}
                  className={`w-full h-9 px-2 flex items-center gap-3 rounded-lg text-sm transition-colors cursor-pointer ${
                    open ? "bg-blue-50 font-bold text-blue-700" : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="w-8 shrink-0 font-semibold">{star} ★</span>
                  <span className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
                    <span
                      className="block h-full rounded-full bg-amber-400 transition-[width] duration-500"
                      style={{ width: `${percentOf(count, total)}%` }}
                    />
                  </span>
                  <span className="w-8 shrink-0 text-right font-semibold text-slate-900">{count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>

      <div className="grid grid-cols-2 md:max-xl:grid-cols-4 md:max-xl:col-span-2 gap-3">
        <StatTile
          icon={Clock}
          label="រង់ចាំការឆ្លើយតប"
          value={total - replied}
          note="ចុចដើម្បីមើល"
          className="bg-amber-50 text-amber-700"
          onClick={onWaiting}
        />
        <StatTile
          icon={MessageSquareReply}
          label="បានឆ្លើយតប"
          value={percentOf(replied, total)}
          suffix="%"
          note={`${replied} ក្នុងចំណោម ${total}`}
          className="bg-blue-50 text-blue-700"
        />
        <StatTile
          icon={Smile}
          label="ពេញចិត្ត"
          value={percentOf(good, total)}
          suffix="%"
          note="មតិ 4 និង 5 ផ្កាយ"
          className="bg-emerald-50 text-emerald-700"
        />
        <StatTile
          icon={Sparkles}
          label="ថ្មីក្នុង 30 ថ្ងៃ"
          value={fresh}
          note={`30 ថ្ងៃមុននោះ៖ ${before}`}
          className="bg-violet-50 text-violet-700"
        />
      </div>
    </div>
  );
};

export default ReviewSummary;
