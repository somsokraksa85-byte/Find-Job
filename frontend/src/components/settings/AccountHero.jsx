import React from "react";
import { Mail } from "lucide-react";
import { UserAvatar } from "@/components/dashboard/AccountMenu";
import DotGrid from "@/components/DotGrid";

/** For the buttons on the dark background */
export const LIGHT_BUTTON = "flex-1 sm:flex-none h-11 px-4 rounded-xl bg-white/10 text-white hover:bg-white/20 hover:text-white";

/** Who is signed in. `line` is one more line of text, `children` are buttons. */
const AccountHero = ({ user, title = "p", line, children }) => {
  const Title = title;
  return (
    <section className="relative isolate overflow-hidden mb-6 rounded-3xl bg-[#1b1340] text-white">
      <div className="absolute inset-0 -z-10 opacity-50" aria-hidden="true">
        <DotGrid dotSize={3} gap={22} baseColor="#3b2f73" activeColor="#ffc629" proximity={110} />
      </div>
      <div className="flex flex-col md:flex-row md:items-center gap-5 p-5 md:p-7">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <UserAvatar user={user} className="size-16 md:size-20 shrink-0 text-2xl ring-4 ring-white/15" />
          <div className="min-w-0">
            <Title className="text-xl md:text-2xl font-bold truncate">{user.name}</Title>
            <p className="flex items-center gap-2 mt-1 text-sm text-white/75">
              <Mail className="size-4 shrink-0" /> <span className="truncate">{user.email}</span>
            </p>
            {line && <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 mt-2 text-sm font-semibold">{line}</div>}
          </div>
        </div>
        <div className="flex gap-2">{children}</div>
      </div>
    </section>
  );
};

export default AccountHero;
