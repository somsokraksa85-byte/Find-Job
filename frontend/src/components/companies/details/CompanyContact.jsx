import React from "react";
import { ExternalLink, Globe, Mail, MapPin, Navigation, Phone } from "lucide-react";

const Row = ({ icon: Icon, label, href, children }) => {
  const outside = href?.startsWith("http");
  const Tag = href ? "a" : "div";
  return (
    <Tag
      {...(href && { href })}
      {...(outside && { target: "_blank", rel: "noopener noreferrer" })}
      className={`flex items-center gap-3.5 -mx-2 p-2 rounded-xl ${href ? "hover:bg-slate-50 outline-none focus-visible:ring-3 focus-visible:ring-blue-400" : ""}`}
    >
      <span className="size-11 shrink-0 grid place-items-center rounded-xl bg-blue-50 text-blue-700">
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-slate-500">{label}</span>
        <span className="block font-semibold text-slate-900 break-words">{children}</span>
      </span>
      {outside && <ExternalLink className="size-4 shrink-0 text-slate-400" />}
    </Tag>
  );
};

/** How to reach the company. Nothing is shown when nothing was filled in. */
const CompanyContact = ({ company }) => {
  const address = [...new Set([company.address, company.city, company.province, company.country])].filter(Boolean).join(", ");
  // Only real web addresses may become a link
  const website = /^https?:\/\//i.test(company.website || "") ? company.website : null;
  if (!address && !website && !company.email && !company.phone) return null;
  return (
    <section aria-label="ទំនាក់ទំនង" className="p-5 md:p-6 bg-white border border-slate-200 rounded-3xl">
      <h2 className="text-xl font-bold text-slate-900">ទំនាក់ទំនង</h2>
      <div className="grid sm:max-lg:grid-cols-2 gap-x-6 gap-y-1.5 mt-3">
        {website && (
          <Row icon={Globe} label="គេហទំព័រ" href={website}>
            {website.replace(/^https?:\/\/(www\.)?|\/$/gi, "")}
          </Row>
        )}
        {company.email && (
          <Row icon={Mail} label="អ៊ីមែល" href={`mailto:${company.email}`}>
            {company.email}
          </Row>
        )}
        {company.phone && (
          <Row icon={Phone} label="លេខទូរសព្ទ" href={`tel:${company.phone}`}>
            {company.phone}
          </Row>
        )}
        {address && (
          <Row icon={MapPin} label="អាសយដ្ឋាន">
            {address}
          </Row>
        )}
      </div>
      {address && (
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${company.name}, ${address}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 h-12 flex items-center justify-center gap-2 rounded-xl bg-slate-100 font-bold text-slate-800 hover:bg-slate-200 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
        >
          <Navigation className="size-4" /> មើលលើ Google Maps
        </a>
      )}
    </section>
  );
};

export default CompanyContact;
