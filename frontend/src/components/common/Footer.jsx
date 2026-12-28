import React from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";
import SocialIcons from "./SocialIcons";
import { useSettings } from "../../context/SettingsContext";
import {
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  UserPlus,
  Search,
  Bookmark,
  ShieldCheck,
  FileText,
} from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const site = useSettings();

  return (
    <footer className="mt-20 border-t border-slate-200/80 bg-white relative overflow-hidden">
      {/* Decorative top accent line */}
      <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500" />

      <div className="page-width py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3 group">
              <Logo className="h-10" />
            </Link>

            <p className="text-sm text-slate-500 leading-relaxed font-normal">
              {site.site_description}
            </p>

            {/* Social Icons */}
            <SocialIcons site={site} />
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-slate-900 font-bold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span>
              តំណភ្ជាប់រហ័ស
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link
                  to="/jobs"
                  className="hover:text-blue-600 transition-colors inline-flex items-center gap-2 group py-0.5"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-transform" />
                  ស្វែងរកការងារ
                </Link>
              </li>
              <li>
                <Link
                  to="/companies"
                  className="hover:text-blue-600 transition-colors inline-flex items-center gap-2 group py-0.5"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-transform" />
                  ក្រុមហ៊ុនទាំងអស់
                </Link>
              </li>
              <li>
                <Link
                  to="/tips"
                  className="hover:text-blue-600 transition-colors inline-flex items-center gap-2 group py-0.5"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-transform" />
                  គន្លឹះការងារ
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="hover:text-blue-600 transition-colors inline-flex items-center gap-2 group py-0.5"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-transform" />
                  អំពីយើង
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-blue-600 transition-colors inline-flex items-center gap-2 group py-0.5"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-transform" />
                  ទំនាក់ទំនង
                </Link>
              </li>
            </ul>
          </div>

          {/* Job Seekers Links */}
          <div>
            <h4 className="text-slate-900 font-bold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
              សម្រាប់បេក្ខជន
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link
                  to="/register"
                  className="hover:text-blue-600 transition-colors inline-flex items-center gap-2 py-0.5"
                >
                  <UserPlus className="w-4 h-4 text-slate-400" />
                  បង្កើតគណនី
                </Link>
              </li>
              <li>
                <Link
                  to="/jobs"
                  className="hover:text-blue-600 transition-colors inline-flex items-center gap-2 py-0.5"
                >
                  <Search className="w-4 h-4 text-slate-400" />
                  ស្វែងរកឱកាស
                </Link>
              </li>
              <li>
                <Link
                  to="/seeker/saved-jobs"
                  className="hover:text-blue-600 transition-colors inline-flex items-center gap-2 py-0.5"
                >
                  <Bookmark className="w-4 h-4 text-slate-400" />
                  ការងារបានរក្សាទុក
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details Column */}
          <div>
            <h4 className="text-slate-900 font-bold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
              ព័ត៌មានទំនាក់ទំនង
            </h4>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Mail className="w-4 h-4" />
                </div>
                <a href={`mailto:${site.contact_email}`} className="truncate hover:text-blue-600">
                  {site.contact_email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Phone className="w-4 h-4" />
                </div>
                <a href={`tel:${site.contact_phone.replace(/[^+\d]/g, "")}`} className="hover:text-blue-600">
                  {site.contact_phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <span>{site.address}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Footer / Copyright */}
      <div className="border-t border-slate-100 bg-slate-50/70 py-6">
        <div className="page-width">
          <div className="flex flex-col md:flex-row justify-between items-center text-xs sm:text-sm text-slate-500 gap-4">
            <p>&copy; {currentYear} {site.site_name}. រក្សាសិទ្ធិគ្រប់យ៉ាង។</p>
            <div className="flex flex-wrap justify-center gap-6">
              <Link to="/privacy" className="hover:text-blue-600 transition-colors inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                គោលការណ៍ឯកជនភាព
              </Link>
              <Link to="/terms" className="hover:text-blue-600 transition-colors inline-flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-slate-400" />
                លក្ខខណ្ឌសេវាកម្ម
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
