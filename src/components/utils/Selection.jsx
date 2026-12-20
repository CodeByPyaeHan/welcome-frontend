import { Link } from "react-router-dom";
import { getImageByName } from "../../services/cacheImages";
import { contestantAPI } from "../../services/api";
import { imageUrl } from "../../services/imageUrl";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { HashLoader } from "react-spinners";

export default function Selections() {
  const [boy, setBoy] = useState(null);
  const [girl, setGirl] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      let boyUrl = null;
      let girlUrl = null;

      try {
        const res = await contestantAPI.getAll();
        const list = res.result || [];
        const pick = (gender) =>
          list
            .filter((c) => (c.gender?.name || "").toLowerCase() === gender)
            .sort(
              (a, b) =>
                (parseInt(a.code, 10) || 0) - (parseInt(b.code, 10) || 0)
            )
            .map((c) => imageUrl(c.showImage || c.images?.[0]))
            .filter(Boolean)[0] || null;

        boyUrl = pick("boy");
        girlUrl = pick("girl");
      } catch (err) {
        console.error("Failed to load selection photos", err);
      }

      // Keep the local artwork only as a graceful fallback.
      if (!boyUrl) boyUrl = await getImageByName("boy");
      if (!girlUrl) girlUrl = await getImageByName("girl");

      if (!cancelled) {
        setBoy(boyUrl || null);
        setGirl(girlUrl || null);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 1, ease: "easeInOut" }}
      className="max-w-3xl mx-auto mt-10 grid grid-cols-2 justify-center items-center gap-10 text-center"
    >
      {/* Boy Selection */}
      <Link to="/boys" className="flex flex-col items-center">
        <div className="w-30 h-30 sm:w-40 sm:h-40 rounded-full border-[6px] border-blue-500 overflow-hidden flex items-center justify-center hover:scale-105 transition">
          {boy ? (
            <img
              src={boy} // 🔹 Change this to your boy image path
              alt="Boy"
              className="w-full h-full object-cover"
            />
          ) : (
            <HashLoader color="#26c017" speedMultiplier={3} />
          )}
        </div>
        <p className="mt-4 text-lg font-medium">Boy Selections</p>
      </Link>

      {/* Girl Selection */}
      <Link to="/girls" className="flex flex-col items-center">
        <div className="w-30 h-30 sm:w-40 sm:h-40 rounded-full border-[6px] border-pink-500 overflow-hidden flex items-center justify-center hover:scale-105 transition">
          {girl ? (
            <img
              src={girl} // 🔹 Change this to your girl image path
              alt="Girl"
              className="w-full h-full object-cover"
            />
          ) : (
            <HashLoader color="#26c017" speedMultiplier={3} />
          )}
        </div>
        <p className="mt-4 text-lg font-medium">Girl Selections</p>
      </Link>
    </motion.div>
  );
}
