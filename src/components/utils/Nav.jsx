import { LogOut } from "lucide-react";
import { getImageByName } from "../../services/cacheImages";
import { useEffect, useState } from "react";
import { animate, motion } from "framer-motion";
import { UserRoundCog } from "lucide-react";
import { useAuth } from "../../auth/useAuth";
import { isManager, isAdmin } from "../../auth/role";
import { useNavigate, Link } from "react-router-dom";

export const FadeUp = (delay) => {
  return {
    initial: {
      opacity: 0,
      y: -10,
    },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        duration: 0.5,
        delay: delay,
        ease: "easeInOut",
      },
    },
  };
};

export default function Nav() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [logo, setLogo] = useState(null);
  useEffect(() => {
    getImageByName("logo").then(setLogo);
  }, []);
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };
  return (
    <motion.header
      variants={FadeUp(0.4)}
      initial="initial"
      animate="animate"
      className="w-full bg-[#fde68a] shadow-md  fixed top-0 right-0 left-0 z-40"
    >
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo Section */}
        <Link to="/user" className="flex items-center gap-2">
          <img src={logo} alt="Logo" className="w-8 h-8 md:w-12 md:h-12" />

          {/* App Name (hidden on mobile) */}
          <span className="text-sm md:text-xl font-semibold text-gray-800">
            {user?.name}
          </span>
        </Link>

        {/* Logout */}
        <div className=" flex gap-5">
          {isManager(user) && (
            <button
              onClick={() => {
                const path = isAdmin(user) ? "/admin/event" : "/admin/users";
                navigate(path);
              }}
              className="flex items-center gap-2 bg-green-500 px-3 cursor-pointer hover:bg-cyan-500 py-2 rounded-2xl text-gray-50 transition"
            >
              <UserRoundCog className="w-5 h-5 md:w-6 md:h-6" />
              <span className="hidden md:inline font-medium">Manage</span>
            </button>
          )}

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 cursor-pointer bg-amber-500 px-3 hover:bg-cyan-500 py-2 rounded-2xl text-gray-800 hover:text-gray-50 transition"
          >
            <LogOut className="w-5 h-5 md:w-6 md:h-6" />

            {/* Text only for laptop */}
            <span className="hidden md:inline font-medium">Logout</span>
          </button>
        </div>
      </div>
    </motion.header>
  );
}
