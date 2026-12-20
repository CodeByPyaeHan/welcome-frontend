import { useState, useEffect } from "react";
import { authAPI } from "../../services/api";
import { useAuth } from "../../auth/useAuth";
import { useNavigate } from "react-router-dom";
import { getImageByName } from "../../services/cacheImages";
import { motion } from "framer-motion";
import { Phone, ArrowRight } from "lucide-react";
import { showToast } from "../../components/utils/Toast";
import { HashLoader } from "react-spinners";
import { useEventStatus } from "../../context/EventStatusContext";

export default function Login() {
  const { login } = useAuth();
  const { yearLabel } = useEventStatus();
  const [logo, setLogo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const value = phone.trim();
    if (!/^09\d{7,9}$/.test(value)) {
      showToast(
        "Phone number must start with 09 and contain 9 to 11 digits.",
        "warning",
      );
      return;
    }
    try {
      setIsLoading(true);
      const res = await authAPI.create({ phone: value });
      login({ ...(res.result || {}), phone: value });
      navigate("/otp");
      showToast("OTP sent. Please verify the code.", "success");
    } catch (err) {
      const message = err?.message || "Something went wrong";
      showToast(message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getImageByName("logo").then(setLogo);
  }, []);

  return (
    <div
      className="flex items-center justify-center min-h-screen px-6 lg:px-12"
      style={{ backgroundColor: "#FFFBF0" }}
    >
      <div className="grid items-center w-full max-w-6xl gap-12 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden lg:block"
        >
          <div className="space-y-6">
            {logo ? (
              <motion.img
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4, ease: "easeInOut" }}
                src={logo}
                alt=""
                className="w-[150px] xl:w-[250px] md:w-[200px] lg:w-[250px] relative z-10 drop-shadow"
              />
            ) : (
              <HashLoader color="#26c017" size={42} speedMultiplier={3} />
            )}

            <div>
              <h1 className="mb-4 text-4xl text-amber-500">
                Fresher Welcome {yearLabel}
              </h1>
              <p className="mb-6 text-xl text-gray-600">
                Cast your vote and crown the stars of this year's freshers
              </p>
              <div className="flex gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: "#F2CC2E" }}
                  />
                  <span>6 Categories</span>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: "#F2CC2E" }}
                  />
                  <span>Live Voting</span>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: "#F2CC2E" }}
                  />
                  <span>Secure Process</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md mx-auto lg:mx-0"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-12 text-center lg:hidden"
          >
            <div className="relative inline-flex items-center justify-center mb-6 overflow-hidden">
              {logo ? (
                <motion.img
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.4, ease: "easeInOut" }}
                  src={logo}
                  alt=""
                  className="w-[100px] xl:w-[100px] md:w-[100px] lg:w-[100px] relative z-10 "
                />
              ) : (
                <HashLoader color="#26c017" size={42} speedMultiplier={3} />
              )}
            </div>

            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mb-2 text-2xl"
              style={{ color: "#F2CC2E" }}
            >
              Fresher Welcome {yearLabel}
            </motion.h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="p-8 mb-6 bg-white shadow-2xl rounded-3xl"
          >
            <h1 className="mb-3 text-2xl font-bold leading-tight tracking-tight text-center text-cyan-700 md:text-2xl">
              Sign In
            </h1>

            <div
              className="p-4 mb-6 rounded-2xl"
              style={{ backgroundColor: "#FFF9E6" }}
            >
              <p className="text-sm leading-relaxed text-center text-gray-700">
                Sign-in is available for{" "}
                <span className="font-extrabold">UCSMGY family</span> using your
                registered Myanmar phone number.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-6"
              autoComplete="off"
            >
              <div>
                <div className="relative">
                  <div className="absolute text-gray-400 transform -translate-y-1/2 left-4 top-1/2">
                    <Phone className="w-5 h-5" />
                  </div>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09xxxxxxxxx"
                    className="w-full py-4 pl-12 pr-4 transition-all border-2 border-gray-200 rounded-xl focus:border-transparent focus:outline-none focus:ring-2"
                    required
                  />
                </div>
                <label
                  htmlFor="phone"
                  className="block mt-2 mb-4 text-sm text-gray-400"
                >
                  Use your registered Myanmar phone number (09...)
                </label>
              </div>

              {isLoading ? (
                <div className="flex justify-center">
                  <HashLoader color="#26c017" size={42} speedMultiplier={3} />
                </div>
              ) : (
                <button
                  type="submit"
                  className="flex items-center justify-center w-full gap-2 py-4 text-white transition-all duration-300 shadow-lg cursor-pointer rounded-xl bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl active:scale-95"
                >
                  <span>Send OTP</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
            </form>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-sm text-center text-gray-500"
          >
            By continuing, you agree to participate in the voting process
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
