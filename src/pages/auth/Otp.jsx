import { useState, useEffect, useRef } from "react";
import { authAPI } from "../../services/api";
import { useAuth } from "../../auth/useAuth";
import Spinner from "../../components/utils/Spinner";
import { getImageByName } from "../../services/cacheImages";
import { motion } from "framer-motion";
import { showToast } from "../../components/utils/Toast";
import { useNavigate } from "react-router-dom";
import { HashLoader } from "react-spinners";

export default function Otp() {
  const navigate = useNavigate();
  const { user, verifyOtp } = useAuth();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputsRef = useRef([]);
  const [logo, setLogo] = useState(null);
  const [seconds, setSeconds] = useState(180);
  const canResend = seconds === 0;

  useEffect(() => {
    inputsRef.current[0]?.focus();
    getImageByName("logo").then(setLogo);
  }, []);

  useEffect(() => {
    if (!user?.phone) {
      navigate("/login", { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (seconds === 0) return;

    const timer = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [seconds]);

  const formatTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleResend = async () => {
    try {
      await authAPI.resendOtp({ phone: user?.phone });
      showToast("OTP sent again", "success");
      setSeconds(180);
    } catch (err) {
      showToast(err?.message || "Failed to resend OTP", "error");
    }
  };

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      inputsRef.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1].focus();
    }
  };

  const handleSubmit = async () => {
    const otpValue = otp.join("");
    if (otpValue.length !== 6) {
      showToast("Please enter 6 digits", "warning");
      return;
    }
    try {
      const res = await authAPI.verify({ phone: user?.phone, code: otpValue });
      // Hydrate full profile (role/name/phone) before navigating so MANAGE/HISTORY show immediately.
      await verifyOtp(res?.result);
      showToast("Verification success", "success");
      navigate("/user", { replace: true });
    } catch (err) {
      showToast(err?.message || "Verification failed", "error");
    }
  };

  return (
    <div
      className={`relative w-full min-h-screen overflow-hidden
           before:content-[''] before:absolute before:w-[1500px] before:h-[1500px] lg:before:h-[2000px] 
           lg:before:w-[2000px] lg:before:top-[-10%]  before:top-[initial] lg:before:right-[48%] 
           before:right-[initial]  max-lg:before:left-[30%] max-sm:bottom-[72%]   max-md:before:left-1/2 
            max-lg:before:bottom-[75%]  before:z-[6] before:rounded-[50%]    max-md:p-6     
            lg:before:-translate-y-1/2  max-lg:before:-translate-x-1/2  before:bg-amber-500 
            before:transition-all before:duration-[2s] lg:before:duration-[1.8s]`}
    >
      <div className="absolute w-full h-full top-0 left-0">
        <div
          className={` absolute top-[80%] lg:top-1/2 left-1/2 grid grid-cols-1 z-[5] -translate-x-1/2 
             -translate-y-full lg:-translate-y-1/2 lg:w-1/2 w-full  transition-[1s]  duration-[0.8s] 
             lg:duration-[0.7s] ease-[ease-in-out]  lg:left-3/4 `}
        >
          <div
            className={` flex items-center justify-center flex-col   transition-all duration-[0.2s] delay-[0.7s] 
              overflow-hidden col-start-1 col-end-2 row-start-1 row-end-2 px-20 max-lg:mt-60  z-20 max-md:px-6 
              max-md:py-0`}
          >
            <div className="w-fullmin-h-screen flex items-center px-4 bg-gray-50 rounded-2xl text-center justify-center shadow-xl md:mt-0 sm:max-w-[400px] xl:p-0 border border-gray-100">
              <div className="p-6  text-center w-full max-w-m rounded-2xl ">
                <h2 className="text-2xl font-semibold p-6 sm:p-8 text-center">
                  Enter code
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  We've sent a verification code to your phone
                  <br />
                  <span className="font-medium text-gray-700">
                    {user?.phone}
                  </span>
                </p>

                <div className="flex justify-center gap-2 sm:gap-3 mb-6">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (inputsRef.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleChange(e.target.value, index)}
                      onKeyDown={(e) => handleKeyDown(e, index)}
                      autoComplete="one-time-code"
                      onFocus={(e) => e.target.select()}
                      className="
        w-10 h-10
        sm:w-12 sm:h-12
        text-center text-lg
        border border-gray-300 rounded-lg
        focus:outline-none focus:ring-2 focus:ring-yellow-400
      "
                    />
                  ))}
                </div>

                <button
                  onClick={handleSubmit}
                  className="w-full bg-yellow-400 cursor-pointer hover:bg-yellow-500 text-black font-medium py-3 rounded-lg transition"
                >
                  Verify & Login
                </button>

                <p className="text-sm text-gray-500 m-4">
                  {canResend ? (
                    <span
                      onClick={handleResend}
                      className="font-medium text-yellow-500 cursor-pointer hover:underline"
                    >
                      Send code again
                    </span>
                  ) : (
                    <>
                      Send code again{" "}
                      <span className="font-medium">{formatTime(seconds)}</span>
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className="absolute h-full w-full top-0 left-0 grid grid-cols-1   max-lg:grid-rows-[1fr_2fr_1fr]  
      lg:grid-cols-2"
      >
        <div
          className={`flex flex-row justify-center lg:flex-col items-center  max-lg:col-start-1 max-lg:col-end-2  
            max-lg:px-[8%]   max-lg:py-10 lg:items-end  text-center z-[6]   max-lg:row-start-1 max-lg:row-end-2    
             pl-[12%] pr-[20%] pt-12 pb-8 `}
        >
          <div
            className={`text-white transition-transform duration-[0.9s]  lg:duration-[1.1s] ease-[ease-in-out] 
               delay-[0.8s] lg:delay-[0.4s]   max-lg:pr-[15%]  max-md:px-4  max-md:py-2 `}
          >
            {logo ? (
              <motion.img
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4, ease: "easeInOut" }}
                src={logo}
                alt=""
                className="w-[150px] xl:w-[250px] md:w-[150px] lg:w-[250px] relative z-10 drop-shadow"
              />
            ) : (
              <Spinner />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}