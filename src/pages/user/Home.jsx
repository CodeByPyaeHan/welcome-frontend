import React from "react";
import { animate, motion } from "framer-motion";
import { BsStars } from "react-icons/bs";
import CountdownCard from "../../components/utils/CountdownCard";
import Selection from "../../components/utils/Selection";
import { getImageByName } from "../../services/cacheImages";
import { useState, useEffect } from "react";
import Spinner from "../../components/utils/Spinner";
import History from "./History";
import { useAuth } from "../../auth/useAuth";
import { useEventStatus } from "../../context/EventStatusContext";
export const FadeUp = (delay) => {
  return {
    initial: {
      opacity: 0,
      y: 50,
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
const Home = () => {
  const { user } = useAuth();
  const { yearLabel } = useEventStatus();
  const [logo, setLogo] = useState(null);
  useEffect(() => {
    getImageByName("logo").then(setLogo);
  }, []);
  return (
    <section className="overflow-hidden relative">
      <div className="container grid grid-cols-1 md:grid-cols-2 min-h-[350px] ">
        {/* title */}
        <div>
          <div className=" text-center justify-center py-5 sm:py-10 md:py-15 md:text-center space-y-5 lg:max-w-[600px]">
            {" "}
            <motion.h1
              variants={FadeUp(0.7)}
              initial="initial"
              animate="animate"
              className="text-3xl lg:text-4xl font-Dancing !loading-snug"
            >
              <span className="text-cyan-400 inline-flex items-center gap-2">
                <BsStars className="text-amber-500" />
                Fresher Welcome
                <BsStars className="text-amber-500" />
              </span>
            </motion.h1>
            <motion.h1
              variants={FadeUp(0.6)}
              initial="initial"
              animate="animate"
              className="text-2xl lg:text-5xl font-Bitcount  !loading-snug  "
            >
              {yearLabel}
            </motion.h1>
          </div>
        </div>
        {/* Countdown card */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8, ease: "easeInOut" }}
          className=""
        >
          <CountdownCard />
        </motion.div>
        {/* Selection box */}
        {user?.status == 1 ? <History /> : ""}

        <Selection />
      </div>
    </section>
  );
};

export default Home;
