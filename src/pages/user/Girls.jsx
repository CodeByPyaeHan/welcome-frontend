import React from "react";
import Carousel from "../../components/utils/Carousel";
import { MdKeyboardArrowLeft } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { contestantAPI } from "../../services/api";
import { imageUrl } from "../../services/imageUrl";
import { useState, useEffect } from "react";
const ImageWithLoader = ({ src, alt }) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative">
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      )}
      <img
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        className={`rounded-2xl transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
};

const Girls = () => {
  const navigate = useNavigate();
  const [Girls, setGirls] = useState([]);

  useEffect(() => {
    const loadImages = async () => {
      try {
        const res = await contestantAPI.getAll();
        const urls = res.result
          .filter((c) => (c.gender?.name || "").toLowerCase() === "girl")
          .sort((a, b) => (parseInt(a.code, 10) || 0) - (parseInt(b.code, 10) || 0))
          .map((c) => imageUrl(c.showImage || c.images?.[0]))
          .filter(Boolean);
        setGirls(urls);
      } catch (err) {
        console.error("Failed to load girl photos", err);
      }
    };

    loadImages();
  }, []);

  return (
    <>
      <motion.div
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.4, ease: "easeInOut" }}
        className="absolute top-23 left-4 z-30"
      >
        <button
          onClick={() => navigate("/user")}
          className="p-1 rounded-2xl cursor-pointer shadow bg-gray-400 text-gray-800 hover:bg-white"
        >
          <MdKeyboardArrowLeft size={40} />
        </button>
      </motion.div>
      <div className="relative min-h-screen flex items-center justify-center">
        <div className="max-w-lg">
          <motion.div
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4, ease: "easeInOut" }}
            className=" text-center font-Mogra text-4xl mb-5"
          >
            Girl Selections
          </motion.div>
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.8, ease: "easeInOut" }}
            className=""
          >
            <Carousel>
              {Girls.map((img, index) => (
                <div key={index} className="w-full">
                  <ImageWithLoader src={img} alt={`Girl-${index + 1}`} />
                </div>
              ))}
            </Carousel>
            {Girls.length === 0 && (
              <p className="text-center text-gray-600 py-10">
                No girl photos uploaded yet.
              </p>
            )}
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default Girls;
