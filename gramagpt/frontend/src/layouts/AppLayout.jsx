import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import MobileBottomNavigation from "../components/MobileBottomNavigation";
import Sidebar from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";

const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
};

export default function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#f2f7fc] md:flex">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((current) => !current)}
      />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <TopNavbar onToggleSidebar={() => setSidebarCollapsed((current) => !current)} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.main
            key={location.pathname}
            variants={pageTransition}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="mx-auto flex w-full max-w-[100rem] flex-1 px-4 pb-24 pt-5 sm:px-6 sm:pt-6 md:px-6 md:pb-10"
          >
            <Outlet />
          </motion.main>
        </AnimatePresence>
      </div>
      <MobileBottomNavigation />
    </div>
  );
}

