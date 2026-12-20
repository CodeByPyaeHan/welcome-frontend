import React from "react";
import { motion } from "framer-motion";
import { FaCrown } from "react-icons/fa6";
import { IoMdStar } from "react-icons/io";
import { FaRegStar } from "react-icons/fa";
import BlurText from "../../components/utils/BlurText";
import TextType from "../../components/utils/TextType";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { cacheImages } from "../../services/cacheImages";
import { images } from "../../services/imagesList";

const PageNotFound = () => {
  const navigate = useNavigate();
  useEffect(() => {
    cacheImages(images);

    const timer = setTimeout(() => {
      navigate("/home");
    }, 10000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-300 to-amber-200 text-black ">
        <h1 className="text-9xl">404 NOT FOUND!</h1>
      </div>
    </>
  );
};

export default PageNotFound;
