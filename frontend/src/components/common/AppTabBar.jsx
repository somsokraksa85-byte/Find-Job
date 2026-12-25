import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronRight, LayoutGrid } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

const tabClass = (active) =>
  `flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
    active ? "text-blue-600" : "text-slate-500"
  }`;

const TabIcon = ({ icon: Icon, active, badge = 0 }) => (
  <span
    className={`relative w-14 h-8 rounded-full flex items-center justify-center transition-colors ${
      active ? "bg-blue-100" : ""
    }`}
  >
    <Icon className="w-[22px] h-[22px]" />
    {badge > 0 && (
      <span className="absolute top-0 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
        {badge > 9 ? "9+" : badge}
      </span>
    )}
  </span>
);

/**
 * App-style tab bar for phones.
 * `tabs` are always visible; `more` items open in a drawer that can be swiped away.
 */
const AppTabBar = ({ tabs, more = [], footer }) => {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const matches = (item) => (item.end ? pathname === item.to : pathname.startsWith(item.to));
  const moreActive = more.some(matches);
  const moreBadge = more.reduce((sum, item) => sum + (item.badge || 0), 0);

  return (
    <nav
      aria-label="ម៉ឺនុយមេ"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
    >
      <div
        className="grid h-16"
        style={{ gridTemplateColumns: `repeat(${tabs.length + (more.length ? 1 : 0)}, 1fr)` }}
      >
        {tabs.map(({ to, label, icon, badge, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => tabClass(isActive)}>
            {({ isActive }) => (
              <>
                <TabIcon icon={icon} active={isActive} badge={badge} />
                {label}
              </>
            )}
          </NavLink>
        ))}

        {more.length > 0 && (
          <>
            <button type="button" onClick={() => setOpen(true)} className={tabClass(moreActive)}>
              <TabIcon icon={LayoutGrid} active={moreActive} badge={moreBadge} />
              ច្រើនទៀត
            </button>
            <Drawer open={open} onOpenChange={setOpen}>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle className="text-lg font-bold">ម៉ឺនុយ</DrawerTitle>
                  <DrawerDescription className="sr-only">ទំព័រផ្សេងទៀត</DrawerDescription>
                </DrawerHeader>
                <div className="px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                  {more.map(({ to, label, icon: Icon, badge, end }) => (
                    <Link
                      key={to}
                      to={to}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-4 px-3 py-4 rounded-xl font-semibold active:bg-slate-100 ${
                        matches({ to, end }) ? "text-blue-600" : "text-slate-700"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="flex-1">{label}</span>
                      {badge > 0 && (
                        <span className="min-w-6 h-6 px-1.5 rounded-full bg-rose-500 text-white text-xs font-bold flex items-center justify-center">
                          {badge}
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Link>
                  ))}
                  {footer}
                </div>
              </DrawerContent>
            </Drawer>
          </>
        )}
      </div>
    </nav>
  );
};

export default AppTabBar;
