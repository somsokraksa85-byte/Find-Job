import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSignOut } from "@/hooks/useSignOut";
import {
  ChevronDown,
  LayoutDashboard,
  Menu,
  MessageSquare,
  ScrollText,
  Search,
  Settings,
  UserCircle,
  X,
} from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { NavigationMenu as NavMenu } from "radix-ui";
import JobsMenuPanel from "./JobsMenuPanel";
import Logo from "./Logo";
import NotificationMenu from "./NotificationMenu";
import QuickSearch from "./QuickSearch";
import AccountMenu from "@/components/dashboard/AccountMenu";
import { NavBadge, navIconButton } from "./NavParts";

const Navbar = ({ unreadMessages = 0 }) => {
  const { user, isAuthenticated } = useAuth();
  const signOut = useSignOut();
  const isSeeker = user?.role === "seeker";
  const { pathname } = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [openPanel, setOpenPanel] = useState("");
  const [scrolled, setScrolled] = useState(false);

  // The bar is see-through on top of the dark Home, Jobs, Companies, Tips, About, Contact, Terms and Privacy headers, and white everywhere else
  const onDark =
    isMenuOpen || (["/", "/jobs", "/companies", "/tips", "/about", "/contact", "/terms", "/privacy"].includes(pathname) && !scrolled && !openPanel);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setOpenPanel("");
  }, [pathname]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const handleLogout = () => {
    setIsMenuOpen(false);
    signOut();
  };

  const navLinks = isSeeker
    ? [
        { name: "ការងារ", path: "/jobs", panel: true },
        { name: "ក្រុមហ៊ុន", path: "/companies" },
        { name: "គន្លឹះការងារ", path: "/tips" },
        { name: "រក្សាទុក", path: "/seeker/saved-jobs" },
        { name: "ពាក្យសុំ", path: "/seeker/applications" },
      ]
    : [
        { name: "ការងារ", path: "/jobs", panel: true },
        { name: "ក្រុមហ៊ុន", path: "/companies" },
        { name: "គន្លឹះការងារ", path: "/tips" },
        { name: "អំពីយើង", path: "/about" },
        { name: "ទំនាក់ទំនង", path: "/contact" },
      ];

  const accountLinks = isSeeker
    ? [
        { name: "ព័ត៌មានផ្ទាល់ខ្លួន", path: "/seeker/profile", icon: UserCircle },
        { name: "ប្រវត្តិរូបសង្ខេប (CV)", path: "/seeker/resume", icon: ScrollText },
        { name: "ការកំណត់", path: "/seeker/settings", icon: Settings },
      ]
    : [
        { name: "ផ្ទាំងគ្រប់គ្រង", path: `/${user?.role}`, icon: LayoutDashboard },
        { name: "ការកំណត់", path: `/${user?.role}/settings`, icon: Settings },
      ];

  const isActive = (path) => pathname === path || pathname.startsWith(`${path}/`);
  // The highlight follows the mouse, and rests on the current page
  const highlighted = hovered || navLinks.find((link) => isActive(link.path))?.path;
  const iconButton = navIconButton(onDark);

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        layoutRoot
        className={`fixed top-(--bar) inset-x-0 z-50 border-b transition-colors duration-300 ${
          isMenuOpen
            ? "bg-[#1b1340] border-white/10"
            : onDark
              ? "bg-transparent border-white/10"
              : "bg-white border-slate-200"
        }`}
      >
          <div className="page-width h-16 md:h-20 flex items-center gap-3 lg:gap-8">
            <Link to="/" className="shrink-0" aria-label="Orkas ទំព័រដើម">
              <Logo variant={onDark ? "light" : "dark"} className="h-8" />
            </Link>

            <NavMenu.Root
              aria-label="ម៉ឺនុយ"
              value={openPanel}
              onValueChange={setOpenPanel}
              onMouseLeave={() => setHovered(null)}
              className="hidden md:block"
            >
              <NavMenu.List className="flex items-center">
                {navLinks.map((link) => {
                  const current = isActive(link.path);
                  const itemClass = `group relative h-11 px-3 lg:px-4 flex items-center gap-1.5 rounded-full text-sm lg:text-base font-semibold whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-[#ffc629]/60 ${
                    onDark
                      ? "text-white"
                      : current
                        ? "text-blue-700"
                        : "text-slate-600 hover:text-slate-900"
                  }`;
                  const content = (
                    <>
                      {highlighted === link.path && (
                        <motion.span
                          layoutId="nav-highlight"
                          transition={{ type: "spring", stiffness: 420, damping: 36 }}
                          className={`absolute inset-0 rounded-full ${
                            onDark ? "bg-white/15" : "bg-blue-100"
                          }`}
                        />
                      )}
                      <span className="relative">{link.name}</span>
                      {link.panel && (
                        <ChevronDown className="relative w-4 h-4 transition-transform group-data-[state=open]:rotate-180" />
                      )}
                    </>
                  );

                  return (
                    <NavMenu.Item
                      key={link.path}
                      value={link.path}
                      onMouseEnter={() => setHovered(link.path)}
                    >
                      {link.panel ? (
                        <>
                          <NavMenu.Trigger className={itemClass}>{content}</NavMenu.Trigger>
                          <NavMenu.Content className="fixed top-[calc(4rem+var(--bar))] md:top-[calc(5rem+var(--bar))] inset-x-0 bg-white border-b border-slate-200 shadow-xl max-h-[calc(100dvh-5rem)] overflow-y-auto data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-2 duration-200">
                            <JobsMenuPanel />
                          </NavMenu.Content>
                        </>
                      ) : (
                        <NavMenu.Link asChild active={current}>
                          <Link to={link.path} className={itemClass}>
                            {content}
                          </Link>
                        </NavMenu.Link>
                      )}
                    </NavMenu.Item>
                  );
                })}
              </NavMenu.List>
            </NavMenu.Root>

            <div className="ml-auto flex items-center gap-2 md:gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  setIsSearchOpen(true);
                }}
                aria-label="ស្វែងរក"
                className={`${iconButton} 2xl:w-80 2xl:px-4 2xl:gap-3 2xl:justify-start`}
              >
                <Search className="w-5 h-5 shrink-0" />
                <span
                  className={`hidden 2xl:block flex-1 text-left text-[15px] truncate ${
                    onDark ? "text-white/80" : "text-slate-500"
                  }`}
                >
                  ស្វែងរកការងារ ឬក្រុមហ៊ុន
                </span>
                <kbd
                  className={`hidden 2xl:block text-xs font-semibold px-1.5 py-0.5 rounded-md border ${
                    onDark ? "border-white/25 text-white/80" : "border-slate-200 text-slate-500"
                  }`}
                >
                  Ctrl K
                </kbd>
              </button>

              {isAuthenticated ? (
                <>
                  {!isSeeker && (
                    <Link
                      to={accountLinks[0].path}
                      title={accountLinks[0].name}
                      className="hidden md:flex size-11 lg:w-auto lg:px-5 shrink-0 items-center justify-center gap-2 rounded-full text-[15px] font-bold whitespace-nowrap bg-[#ffc629] text-[#1b1340] hover:bg-[#ffd45c] transition-colors outline-none focus-visible:ring-3 focus-visible:ring-[#ffc629]/60"
                    >
                      <LayoutDashboard className="size-5" />
                      <span className="sr-only lg:not-sr-only">{accountLinks[0].name}</span>
                    </Link>
                  )}
                  {/* On phones, messages are in the tabs at the bottom */}
                  {isSeeker && (
                    <Link
                      to="/seeker/messages"
                      title="សារ"
                      aria-label={`សារ ${unreadMessages} មិនទាន់អាន`}
                      aria-current={isActive("/seeker/messages") ? "page" : undefined}
                      className={`max-md:hidden ${iconButton} ${
                        isActive("/seeker/messages") ? "bg-blue-100! border-blue-200! text-blue-700!" : ""
                      }`}
                    >
                      <MessageSquare className="w-5 h-5" />
                      <NavBadge count={unreadMessages} />
                    </Link>
                  )}
                  <NotificationMenu role={user?.role} onDark={onDark} />
                  <AccountMenu
                    role={user?.role}
                    user={user}
                    links={accountLinks}
                    onDark={onDark}
                    onLogout={signOut}
                    className="max-md:hidden"
                  />
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={`hidden md:flex h-10 px-3 items-center rounded-full text-[15px] font-semibold ${
                      onDark ? "text-white hover:bg-white/10" : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    ចូលប្រើ
                  </Link>
                  <Link
                    to="/register"
                    className="hidden md:flex h-10 px-5 items-center rounded-full text-[15px] font-bold bg-[#ffc629] text-[#1b1340] hover:bg-[#ffd45c] transition-colors"
                  >
                    ចុះឈ្មោះ
                  </Link>
                </>
              )}

              {/* Seekers use the bottom tabs on phones instead */}
              {!isSeeker && (
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  aria-expanded={isMenuOpen}
                  aria-label={isMenuOpen ? "បិទម៉ឺនុយ" : "បើកម៉ឺនុយ"}
                  className={`md:hidden ${iconButton}`}
                >
                  {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              )}
            </div>
          </div>

          {/* On phones the menu opens under the bar */}
          <AnimatePresence initial={false}>
            {isMenuOpen && !isSeeker && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="md:hidden overflow-hidden"
              >
                <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto px-3 pb-5">
                  <nav aria-label="ម៉ឺនុយទូរសព្ទ" className="py-2">
                    {navLinks.map((link) => (
                      <Link
                        key={link.path}
                        to={link.path}
                        className={`block px-4 py-3.5 rounded-2xl text-lg font-semibold ${
                          isActive(link.path) ? "bg-white/10 text-[#ffc629]" : "text-white active:bg-white/10"
                        }`}
                      >
                        {link.name}
                      </Link>
                    ))}
                  </nav>
                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10">
                    {isAuthenticated ? (
                      <>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="h-12 rounded-full font-semibold text-white border border-white/25"
                        >
                          ចាកចេញ
                        </button>
                        <Link
                          to={accountLinks[0].path}
                          className="h-12 rounded-full flex items-center justify-center font-bold bg-[#ffc629] text-[#1b1340]"
                        >
                          {accountLinks[0].name}
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/login"
                          className="h-12 rounded-full flex items-center justify-center font-semibold text-white border border-white/25"
                        >
                          ចូលប្រើ
                        </Link>
                        <Link
                          to="/register"
                          className="h-12 rounded-full flex items-center justify-center font-bold bg-[#ffc629] text-[#1b1340]"
                        >
                          ចុះឈ្មោះ
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
      </motion.header>

      {/* Tap outside to close the phone menu */}
      {isMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setIsMenuOpen(false)}
          className="md:hidden fixed inset-0 z-40 bg-slate-900/40"
        />
      )}

      <QuickSearch open={isSearchOpen} onOpenChange={setIsSearchOpen} />
    </MotionConfig>
  );
};

export default Navbar;
