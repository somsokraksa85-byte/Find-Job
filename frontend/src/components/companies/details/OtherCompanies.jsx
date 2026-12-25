import React, { useEffect, useState } from "react";
import SwipeRow from "@/components/home/SwipeRow";
import { companies as companiesApi } from "@/services/api";
import CompanyCard from "../CompanyCard";

/** Companies from the same industry first, then the ones with the most jobs */
const OtherCompanies = ({ company, followed }) => {
  const [list, setList] = useState([]);
  const { id, industry } = company;

  useEffect(() => {
    let active = true;
    Promise.all([industry ? companiesApi.getAll({ industry, per_page: 5 }) : null, companiesApi.getAll({ per_page: 5 })])
      .then((answers) => {
        const found = answers.flatMap((res) => res?.data.data.data || []).filter((item) => item.id !== id);
        if (active) setList([...new Map(found.map((item) => [item.id, item])).values()].slice(0, 4));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [id, industry]);

  if (!list.length) return null;
  return (
    <section aria-labelledby="others-title" className="mt-10 md:mt-14">
      <h2 id="others-title" className="mb-4 text-xl md:text-2xl font-bold text-slate-900">
        ក្រុមហ៊ុនផ្សេងទៀត
      </h2>
      <SwipeRow className="md:gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {list.map((item) => (
          <li key={item.id} className="min-w-0">
            <CompanyCard company={item} followed={followed} />
          </li>
        ))}
      </SwipeRow>
    </section>
  );
};

export default OtherCompanies;
