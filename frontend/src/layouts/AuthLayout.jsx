import React, { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useSearchParams } from "react-router-dom";
import { ArrowLeft, BellRing, FileText, Megaphone, MessageSquare, Users } from "lucide-react";
import DotGrid from "@/components/DotGrid";
import AuthMascot from "@/components/auth/AuthMascot";
import Logo from "@/components/common/Logo";
import CompanyLogo from "@/components/companies/CompanyLogo";
import { companies as companiesApi } from "@/services/api";

const FOR_SEEKERS = [
  [FileText, "ដាក់ CV ម្តង ប្រើបានច្រើនការងារ"],
  [MessageSquare, "ផ្ញើសារទៅនិយោជកដោយផ្ទាល់"],
  [BellRing, "ទទួលដំណឹង ពេលមានការងារថ្មី"],
];
const FOR_EMPLOYERS = [
  [Megaphone, "ប្រកាសការងារ ពីកន្លែងតែមួយ"],
  [Users, "មើល CV និងជ្រើសរើសបេក្ខជន"],
  [MessageSquare, "ជជែក និងណាត់សម្ភាសន៍"],
];

const panelFor = (pathname, role) => {
  if (pathname === "/register")
    return role === "employer"
      ? { title: "រកមនុស្សដែលត្រូវនឹងក្រុមអ្នក", points: FOR_EMPLOYERS }
      : { title: "ឱកាសរបស់អ្នក ចាប់ផ្តើមនៅទីនេះ", points: FOR_SEEKERS };
  if (pathname === "/login") return { title: "ឱកាសថ្មីៗកំពុងរង់ចាំអ្នក", hiring: true };
  return { title: "កុំបារម្ភ យើងជួយអ្នក" };
};

/** The companies with the most open jobs */
const Hiring = () => {
  const [list, setList] = useState([]);
  useEffect(() => {
    companiesApi
      .getFeatured()
      .then((res) => setList(res.data.data.filter((company) => company.open_jobs_count > 0).slice(0, 5)))
      .catch(() => {});
  }, []);
  return (
    <div className="min-h-24">
      {list.length > 0 && (
        <>
          <p className="text-white/75">កំពុងជ្រើសរើសឥឡូវនេះ</p>
          <ul className="flex flex-wrap justify-center gap-3 mt-3">
            {list.map((company) => (
              <li key={company.id}>
                <Link
                  to={`/companies/${company.id}`}
                  aria-label={company.name}
                  title={company.name}
                  className="block rounded-2xl hover:-translate-y-1 transition-transform outline-none focus-visible:ring-3 focus-visible:ring-[#ffc629]"
                >
                  <CompanyLogo company={company} className="size-14" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

/** Login, register and the password pages: a friend that watches the form on one side, the form on the other */
const AuthLayout = () => {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const [face, setFace] = useState({});
  const { title, points, hiring } = panelFor(pathname, params.get("role"));

  useEffect(() => {
    setFace({});
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="min-h-dvh bg-[#1b1340] lg:bg-white lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative isolate lg:sticky lg:top-0 lg:h-dvh bg-[#1b1340] text-white overflow-hidden flex flex-col">
        <div className="absolute inset-0 -z-10 max-lg:hidden" aria-hidden="true">
          <DotGrid dotSize={3} gap={30} baseColor="#2b2158" activeColor="#ffc629" proximity={130} />
        </div>
        <div className="px-5 lg:px-10 h-24 lg:h-auto lg:pt-8 flex items-center justify-between">
          <Link to="/" aria-label="Orkas ទំព័រដើម" className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-[#ffc629]">
            <Logo variant="light" className="h-8 lg:h-9" />
          </Link>
          {/* Phones: the friend looks over the edge of the form */}
          <span className="lg:hidden self-end size-20 rounded-t-full bg-[#ffc629] grid place-items-center" aria-hidden="true">
            <AuthMascot {...face} className="w-12 translate-x-0.5" />
          </span>
        </div>
        <div className="max-lg:hidden flex-1 min-h-0 flex flex-col items-center justify-center gap-[clamp(1rem,3.5vh,2.25rem)] px-10 pb-10 text-center">
          <span className="size-[clamp(9rem,34vh,20rem)] shrink-0 rounded-full bg-[#ffc629] grid place-items-center" aria-hidden="true">
            <AuthMascot {...face} className="w-[62%] translate-x-[4%] translate-y-[4%]" />
          </span>
          <p className="text-3xl 2xl:text-4xl font-bold leading-normal! text-balance">{title}</p>
          {hiring && <Hiring />}
          {points && (
            <ul className="space-y-3 text-left">
              {points.map(([Icon, text]) => (
                <li key={text} className="flex items-center gap-4 text-lg">
                  <span className="size-11 shrink-0 grid place-items-center rounded-xl bg-white/10 text-[#ffc629]">
                    <Icon className="size-5" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      <main className="relative bg-white max-lg:rounded-t-3xl max-lg:min-h-[calc(100dvh-6rem)] flex flex-col px-5 sm:px-10 pt-7 pb-10 lg:py-8">
        <Link
          to="/"
          className="max-lg:hidden self-end h-11 px-4 inline-flex items-center gap-2 rounded-full font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
        >
          <ArrowLeft className="size-4" /> ត្រឡប់ទៅគេហទំព័រ
        </Link>
        <div className="w-full max-w-xl mx-auto lg:my-auto lg:py-6">
          <Outlet context={setFace} />
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
