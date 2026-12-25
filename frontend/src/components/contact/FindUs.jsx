import React from "react";
import { MapPin, Navigation } from "lucide-react";

const MAP =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3908.855540542754!2d104.88799717481716!3d11.562211988638346!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x310951adb4d4041d%3A0x8a90e729f62ad800!2sETEC%20Center!5e0!3m2!1sen!2skh!4v1788199899899!5m2!1sen!2skh";
const DIRECTIONS = "https://www.google.com/maps/dir/?api=1&destination=ETEC+Center+Phnom+Penh";

const FindUs = ({ address }) => (
  <section aria-labelledby="map-title" className="flex-1 flex flex-col bg-white border border-slate-200 rounded-3xl overflow-hidden">
    <iframe title="ផែនទី ETEC Center" src={MAP} className="block w-full flex-1 min-h-64 border-0 bg-slate-100" loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
    <div className="p-4 md:p-5 flex flex-wrap items-center gap-x-4 gap-y-3">
      <MapPin className="size-6 shrink-0 text-blue-700" />
      <div className="flex-1 min-w-36">
        <h2 id="map-title" className="font-bold text-slate-900">
          ETEC Center
        </h2>
        {address && <p className="text-sm text-slate-600">{address}</p>}
      </div>
      <a
        href={DIRECTIONS}
        target="_blank"
        rel="noreferrer"
        className="h-11 px-5 max-sm:w-full inline-flex items-center justify-center gap-2 rounded-full bg-blue-100 font-bold text-blue-800 hover:bg-blue-200 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
      >
        <Navigation className="size-4" /> មើលផ្លូវ
      </a>
    </div>
  </section>
);

export default FindUs;
