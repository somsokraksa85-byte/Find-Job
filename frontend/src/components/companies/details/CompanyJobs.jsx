import React, { useState } from "react";
import Mascot from "@/components/common/Mascot";
import JobCard from "@/components/jobs/JobCard";
import { Button } from "@/components/ui/button";

const FIRST = 6;

/** The open jobs of the company */
const CompanyJobs = ({ company, saved, applied }) => {
  const [all, setAll] = useState(false);
  const jobs = company.jobs || [];
  if (!jobs.length) {
    return (
      <div className="flex max-sm:flex-col items-center gap-4 p-6 bg-white border border-slate-200 rounded-3xl max-sm:text-center">
        <Mascot mood="sleepy" className="size-24 shrink-0" />
        <div>
          <p className="text-lg font-bold text-slate-900">មិនទាន់មានការងារបើកទេ</p>
          <p className="text-slate-600">តាមដានក្រុមហ៊ុននេះ ដើម្បីដឹងភ្លាមៗពេលមានការងារថ្មី។</p>
        </div>
      </div>
    );
  }
  return (
    <>
      <ul className="grid md:grid-cols-2 gap-4">
        {(all ? jobs : jobs.slice(0, FIRST)).map((job) => (
          <li key={job.id} className="min-w-0">
            <JobCard job={{ ...job, company }} saved={saved} applied={applied.has(job.id)} />
          </li>
        ))}
      </ul>
      {!all && jobs.length > FIRST && (
        <Button variant="outline" size="xl" className="w-full mt-4 h-12 rounded-xl bg-white text-base" onClick={() => setAll(true)}>
          មើលការងារទាំង {jobs.length}
        </Button>
      )}
    </>
  );
};

export default CompanyJobs;
