import React from "react";
import { Copy, Mail, Phone } from "lucide-react";
import toast from "react-hot-toast";
import { SOCIALS } from "@/components/common/SocialIcons";

const copy = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("បានចម្លង");
  } catch {
    toast.error("មិនអាចចម្លងបានទេ");
  }
};

/** Phone, email and social pages from the admin settings. What is not filled in is left out. */
const ContactWays = ({ site }) => {
  const ways = [
    site.contact_phone && { icon: Phone, label: "ទូរសព្ទមកយើង", value: site.contact_phone, href: `tel:${site.contact_phone.replace(/[^+\d]/g, "")}` },
    site.contact_email && { icon: Mail, label: "ផ្ញើអ៊ីមែល", value: site.contact_email, href: `mailto:${site.contact_email}` },
  ].filter(Boolean);
  const socials = SOCIALS.filter(({ key }) => site[key]);

  return (
    <ul className="space-y-3">
      {ways.map(({ icon: Icon, label, value, href }) => (
        <li key={label} className="relative flex items-center gap-3 sm:gap-4 p-4 max-sm:pr-2 md:p-5 bg-white border border-slate-200 rounded-3xl hover:border-blue-300 transition-colors">
          <span className="size-11 sm:size-13 shrink-0 grid place-items-center rounded-2xl bg-blue-100 text-blue-700">
            <Icon className="size-6" />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-sm text-slate-600">{label}</span>
            {/* The link covers the whole card, only the copy button is above it */}
            <a href={href} className="block font-bold text-slate-900 max-sm:text-[clamp(0.8rem,3.5vw,1rem)] md:text-lg wrap-anywhere after:absolute after:inset-0 after:rounded-3xl outline-none focus-visible:after:ring-3 focus-visible:after:ring-blue-400">
              {value}
            </a>
          </span>
          <button
            type="button"
            aria-label={`ចម្លង ${value}`}
            title="ចម្លង"
            onClick={() => copy(value)}
            className="relative z-10 size-11 shrink-0 grid place-items-center rounded-full text-slate-500 hover:bg-blue-50 hover:text-blue-700 cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
          >
            <Copy className="size-5" />
          </button>
        </li>
      ))}
      {socials.length > 0 && (
        <li className="flex flex-wrap gap-3">
          {socials.map(({ key, label, icon: Icon }) => (
            <a
              key={key}
              href={site[key]}
              target="_blank"
              rel="noreferrer"
              className="grow h-13 px-5 inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1b1340] font-bold text-white hover:bg-blue-700 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
            >
              <Icon className="size-5" /> {label}
            </a>
          ))}
        </li>
      )}
    </ul>
  );
};

export default ContactWays;
