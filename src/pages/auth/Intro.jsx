import React from "react";
import { motion } from "framer-motion";
import { FaCrown } from "react-icons/fa6";
import { IoMdStar } from "react-icons/io";
import { FaRegStar } from "react-icons/fa";
import BlurText from "../../components/utils/BlurText";
import TextType from "../../components/utils/TextType";
import { useEffect, useRef } from "react";
import { useAuth } from "../../auth/useAuth";
import { useNavigate } from "react-router-dom";
import { useEventStatus } from "../../context/EventStatusContext";
import {
  cacheImages,
  cacheImageList,
  startIntroImageCache,
} from "../../services/cacheImages";
import { images } from "../../services/imagesList";
import { contestantAPI } from "../../services/api";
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
const Intro = () => {
  const { isAuthenticated } = useAuth();
  const { yearLabel } = useEventStatus();
  const navigate = useNavigate();

  // Keep the latest login state in a ref: the splash timer is created once,
  // so reading the prop directly would send a signed-in user to /login.
  const isAuthenticatedRef = useRef(isAuthenticated);
  useEffect(() => {
    isAuthenticatedRef.current = isAuthenticated;
  }, [isAuthenticated]);

  useEffect(() => {
    startIntroImageCache();
    const fetchData = async () => {
      cacheImageList(Object.values(images));
      const res = await contestantAPI.getAllImages();
      const urls = res.result.map((img) => img.path);
      cacheImageList(urls);
    };
    // fetchData();
    const timer = setTimeout(() => {
      if (isAuthenticatedRef.current) {
        navigate("/user");
      } else {
        navigate("/login");
      }
    }, 10000);
    return () => clearTimeout(timer);
  }, [navigate]);
  return (
    <>
      <div className="flex items-center justify-center min-h-screen text-black bg-gradient-to-br from-amber-300 to-amber-200 ">
        {/* Icon with animation */}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center w-full max-w-md mx-auto text-center"
        >
          <div className="flex justify-center ">
            <IoMdStar className="text-1xl text-amber-600 animate-star" />
            <FaCrown className="text-6xl text-amber-600 animate-beat" />
            <FaRegStar className="text-1xl bottom-1 text-amber-600 animate-beatrotate" />
          </div>{" "}
          <motion.div className="flex justify-center mb-10 ">
            <FaRegStar className="text-4xl text-amber-600 animate-beatrotate" />
            <IoMdStar className="text-1xl text-amber-600 animate-star" />
            <IoMdStar className="ml-10 text-3xl bottom-1 text-amber-600 animate-star" />
          </motion.div>
          <BlurText
            text="Fresher Welcome"
            delay={150}
            animateBy="letters"
            direction="top"
            onAnimationComplete={() => {}}
            className="text-4xl md:text-5xl font-Playwrite drop-shadow-lg"
          />
          <motion.p
            key={yearLabel}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.9, ease: "easeOut" }}
            className="mt-3 text-2xl md:text-3xl font-Bitcount text-amber-800"
          >
            {yearLabel}
          </motion.p>
          {/* Text 1 */}
          <TextType
            text={[
              "We warmly welcome our first-year students — proud new members of the UCSMGY family.",
            ]}
            typingSpeed={100}
            pauseDuration={1500}
            showCursor={true}
            cursorCharacter="|"
            className="mt-4 text-lg font-Mogra md:text-xl opacity-90 mb-30"
          />
          {/* Text 2 */}
        </motion.div>
      </div>
      <motion.div
        initial={{ x: 0, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.4, ease: "easeInOut" }}
        className="absolute w-full text-sm font-bold text-center bottom-8 md:text-base "
      >
        Developed By CrackyShine
      </motion.div>
    </>
  );
};

export default Intro;
