import React from "react";
import CompanyCard from "@/components/companies/CompanyCard";
import { Skeleton } from "@/components/ui/skeleton";
import SectionHead from "./SectionHead";
import SwipeRow from "./SwipeRow";

/** The companies with the most open jobs */
const TopCompanies = ({ companies, loading }) => {
  if (!loading && !companies.length) return null;
  return (
    <section className="py-8 md:py-20 bg-white border-t border-slate-200" aria-labelledby="companies-title">
      <div className="page-width">
        <SectionHead id="companies-title" title="ក្រុមហ៊ុនកំពុងជ្រើសរើស" text="ស្គាល់ក្រុមហ៊ុន មុនពេលដាក់ពាក្យ" to="/companies" link="មើលក្រុមហ៊ុនទាំងអស់" />
        <SwipeRow className="md:gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? [1, 2, 3].map((key) => (
                <li key={key}>
                  <Skeleton className="h-80 rounded-3xl" />
                </li>
              ))
            : companies.map((company) => (
                <li key={company.id} className="min-w-0">
                  <CompanyCard company={company} />
                </li>
              ))}
        </SwipeRow>
      </div>
    </section>
  );
};

export default TopCompanies;
