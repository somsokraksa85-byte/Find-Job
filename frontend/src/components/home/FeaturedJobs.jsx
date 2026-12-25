import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, CalendarClock, ChevronLeft, ChevronRight, MapPin, Star } from "lucide-react";
import { JobImage } from "@/components/jobs/manage/JobParts";
import { Carousel, CarouselContent, CarouselItem, useCarousel } from "@/components/ui/carousel";
import { Skeleton } from "@/components/ui/skeleton";
import { daysLeft, isExpiring, levelLabel, salaryText } from "@/lib/jobs";
import SaveButton from "@/components/jobs/SaveButton";
import SectionHead from "./SectionHead";
import { Dots } from "./SwipeRow";

const slide = "basis-full sm:basis-1/2 lg:basis-1/3 2xl:basis-1/4 pl-4 md:pl-5";

const Arrows = () => {
  const { scrollPrev, scrollNext, canScrollPrev, canScrollNext } = useCarousel();
  if (!canScrollPrev && !canScrollNext) return null;
  return (
    <div className="hidden sm:flex gap-2">
      {[
        ["មុន", ChevronLeft, scrollPrev, canScrollPrev],
        ["បន្ទាប់", ChevronRight, scrollNext, canScrollNext],
      ].map(([label, Icon, go, can]) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          onClick={go}
          disabled={!can}
          className="size-11 grid place-items-center rounded-full bg-[#1b1340] text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer disabled:cursor-default outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
        >
          <Icon className="size-5" />
        </button>
      ))}
    </div>
  );
};

const CarouselDots = ({ count }) => {
  const { api } = useCarousel();
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!api) return undefined;
    const update = () => setAt(api.selectedScrollSnap());
    api.on("select", update);
    return () => api.off("select", update);
  }, [api]);
  return <Dots count={count} at={at} onGo={(index) => api?.scrollTo(index)} />;
};

const FeaturedCard = ({ job, saved }) => {
  const { company } = job;
  const left = daysLeft(job);
  return (
    <article className="group relative h-full flex flex-col bg-white border border-slate-200 rounded-3xl overflow-hidden hover:border-blue-300 transition-colors">
      <div className="relative h-32 bg-[#1b1340] overflow-hidden">
        {(job.image_url || company?.cover_image_url) && (
          <img
            src={job.image_url || company.cover_image_url}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#ffc629] text-sm font-bold text-[#1b1340]">
          <Star className="size-4 fill-current" /> ពិសេស
        </span>
        {/* Above the link that covers the card */}
        <SaveButton job={job} saved={saved} className="absolute! z-10 top-2 right-2" />
      </div>
      <div className="relative flex-1 flex flex-col px-5 pb-5">
        <JobImage job={{ company }} className="size-16 -mt-8 mb-3 ring-4 ring-white" />
        <h3 className="text-lg font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-blue-700">
          <Link to={`/jobs/${job.id}`} className="outline-none after:absolute after:inset-x-0 after:bottom-0 after:-top-32 after:rounded-3xl focus-visible:after:ring-3 focus-visible:after:ring-inset focus-visible:after:ring-blue-400">
            {job.title}
          </Link>
        </h3>
        <p className="text-slate-500 truncate">{company?.name}</p>
        <p className="mt-3 text-xl font-bold text-blue-700">{salaryText(job)}</p>
        <div className="grid gap-2 mt-3 mb-4 md:mb-5 text-sm text-slate-600">
          <span className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-slate-400" /> <span className="truncate">{job.location}</span>
          </span>
          <span className="flex items-center gap-2">
            <Briefcase className="size-4 shrink-0 text-slate-400" />
            <span className="truncate">{[job.job_type?.name, job.experience_level && levelLabel(job.experience_level)].filter(Boolean).join(" · ")}</span>
          </span>
          <span className={`flex items-center gap-2 ${isExpiring(job) ? "font-semibold text-amber-700" : ""}`}>
            <CalendarClock className="size-4 shrink-0 opacity-70" /> {left ? `នៅសល់ ${left} ថ្ងៃ` : "ថ្ងៃចុងក្រោយ"}
          </span>
        </div>
        <span
          aria-hidden="true"
          className="mt-auto h-12 flex items-center justify-center gap-2 rounded-xl bg-blue-50 font-bold text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition-colors"
        >
          មើលការងារ <ArrowRight className="size-5" />
        </span>
      </div>
    </article>
  );
};

/** Jobs chosen by the admin, to swipe or step through */
const FeaturedJobs = ({ jobs, saved, loading }) => {
  if (!loading && !jobs.length) return null;
  return (
    <section className="py-8 md:py-20 bg-white border-y border-slate-200 overflow-x-clip" aria-labelledby="featured-title">
      <Carousel opts={{ align: "start", slidesToScroll: "auto" }} aria-labelledby="featured-title" className="page-width">
        <SectionHead id="featured-title" title="ការងារឆ្នើម" text="ការងារពិសេសដែលយើងជ្រើសរើសសម្រាប់អ្នក" to="/jobs" link="មើលការងារទាំងអស់">
          <Arrows />
        </SectionHead>
        <CarouselContent className="md:-ml-5">
            {loading
              ? [1, 2, 3, 4].map((key) => (
                  <CarouselItem key={key} className={slide}>
                    <Skeleton className="h-[27rem] rounded-3xl" />
                  </CarouselItem>
                ))
              : jobs.map((job) => (
                  <CarouselItem key={job.id} className={slide}>
                    <FeaturedCard job={job} saved={saved} />
                  </CarouselItem>
                ))}
          </CarouselContent>
        <CarouselDots count={jobs.length} />
      </Carousel>
    </section>
  );
};

export default FeaturedJobs;
