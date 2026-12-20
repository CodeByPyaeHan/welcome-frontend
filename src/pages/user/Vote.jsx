/* Vote.jsx */
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdKeyboardArrowLeft } from "react-icons/md";
import { motion, AnimatePresence } from "framer-motion";
import { titleAPI, contestantAPI, voteAPI } from "../../services/api";
import { imageUrl } from "../../services/imageUrl";
import { showToast } from "../../components/utils/Toast";
import { useAuth } from "../../auth/useAuth";
import { HashLoader } from "react-spinners";
import { startIntroImageCache } from "../../services/cacheImages";

/* IMAGE WITH LOADER */
const ImageWithLoader = ({ src, alt }) => {
  const [loaded, setLoaded] = useState(false);

  if (!src)
    return <div className="w-full h-[15rem] bg-gray-200 animate-pulse" />;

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
        className={`w-full h-[15rem] object-contain rounded-2xl transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
};

export default function Vote() {
  const { refreshMe } = useAuth();
  const navigate = useNavigate();

  const [steps, setSteps] = useState([]);
  const [contestants, setContestants] = useState([]);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState({});
  const [activeId, setActiveId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  /* FETCH DATA */
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(false);

      const [titleRes, contestantRes] = await Promise.all([
        titleAPI.getAll(),
        contestantAPI.getAll(),
      ]);

      setSteps(
        (titleRes.result || []).map((t) => ({
          id: t._id,
          title: t.name,
          gender: (t.gender?.name || "").toLowerCase(),
        }))
      );

      const contestantsWithImages = (contestantRes.result || []).map((c) => ({
        ...c,
        image: imageUrl(
          c.voteImage ||
            c.images?.[c.images.length - 1] ||
            "/images/placeholder.png"
        ),
      }));

      setContestants(contestantsWithImages);
    } catch (err) {
      console.error(err);
      setLoadError(true);
      showToast(err?.message || "Failed to load voting data", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    startIntroImageCache();
    fetchData();
  }, [fetchData]);

  if (loading)
    return (
      <div className="flex justify-center h-[40rem] items-center">
        {" "}
        <HashLoader color="#26c017" speedMultiplier={3} />
      </div>
    );

  if (loadError)
    return (
      <div className="flex flex-col justify-center h-[30rem] items-center gap-4 px-6 text-center">
        <p className="text-lg font-semibold text-gray-700">
          We could not load the voting data.
        </p>
        <button
          onClick={fetchData}
          className="bg-green-500 hover:bg-green-600 text-white px-5 py-3 rounded-xl font-semibold"
        >
          Try again
        </button>
      </div>
    );

  if (!steps.length)
    return (
      <div className="flex flex-col justify-center h-[30rem] items-center gap-4 px-6 text-center">
        <p className="text-lg font-semibold text-gray-700">
          Voting is not available right now.
        </p>
        <button
          onClick={() => navigate("/user")}
          className="bg-green-500 hover:bg-green-600 text-white px-5 py-3 rounded-xl font-semibold"
        >
          Back to home
        </button>
      </div>
    );

  const currentStep = steps[step];
  const usedIds = Object.values(selected).map((v) => v._id);

  const filteredContestants = contestants
    .filter((c) => c.gender?.name.toLowerCase() === currentStep.gender)
    .filter((c) => !usedIds.includes(c._id));

  /* HANDLERS */
  const handleNext = () => {
    if (!activeId) return;

    const chosen = filteredContestants.find((c) => c._id === activeId);

    setSelected((prev) => ({
      ...prev,
      [currentStep.id]: chosen,
    }));

    setActiveId(null);

    if (step === steps.length - 1) setShowModal(true);
    else setStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    if (step === 0) return navigate("/user");

    const prevStepId = steps[step - 1].id;

    setSelected((prev) => {
      const copy = { ...prev };
      delete copy[prevStepId];
      return copy;
    });

    setStep((s) => s - 1);
    setActiveId(null);
  };

  const handleSubmit = async () => {
    try {
      setSubmitLoading(true);
      const payload = {
        votes: Object.entries(selected).map(([titleId, contestant]) => ({
          title: titleId,
          contestant: contestant._id,
        })),
      };

      await voteAPI.submit(payload);
      await refreshMe();
      showToast("Vote submitted successfully", "success");
      navigate("/user");
    } catch (err) {
      console.error(err);
      showToast(err?.message || "Vote submission failed", "error");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleCancel = () => {
    setSelected({});
    setStep(0);
    setActiveId(null);
    setShowModal(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen  ">
      {/* STICKY HEADER */}
      <div className="sticky top-13 pt-5  bg-amber-200 z-40 pb-3">
        <div className="flex justify-between items-center mx-3 mb-2">
          <motion.button
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            onClick={handleBack}
            className="p-1 cursor-pointer rounded-xl shadow bg-gray-200 hover:bg-white"
          >
            <MdKeyboardArrowLeft className="text-3xl sm:text-4xl" />
          </motion.button>

          <span className="font-semibold text-sm sm:text-base">
            Step {step + 1} / {steps.length}
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-center">
          Vote For {currentStep.title}
        </h1>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 mx-3 mt-5 gap-3 pb-32">
        {filteredContestants.map((item) => (
          <div
            key={item._id}
            onClick={() => setActiveId(item._id)}
            className={`relative cursor-pointer p-3 rounded-xl shadow transition ${
              activeId === item._id
                ? "ring-4 ring-green-400 scale-[1.02]"
                : "hover:shadow-lg"
            }`}
          >
            {/* CODE */}
            <div className="absolute top-2 left-2 z-10">
              <div className="relative w-fit">
                <div className="absolute inset-0 bg-red-600 translate-x-1 translate-y-1 skew-x-[-20deg] rounded-md" />
                <div className="relative bg-white px-3 py-1.5 text-base sm:text-lg font-bold skew-x-[-20deg] rounded-md shadow">
                  <span className="block skew-x-[20deg] text-yellow-800">
                    {item.code}
                  </span>
                </div>
              </div>
            </div>

            <ImageWithLoader src={item.image} alt={item.name} />

            {/* NAME */}
            <div className="mt-1 relative">
              <div className="absolute inset-0 bg-cyan-600 translate-x-1 translate-y-1 skew-x-[-20deg] rounded-md" />
              <div className="relative bg-white px-4 py-2 text-[12px] sm:text-[16px] md:text-lg font-semibold skew-x-[-20deg] rounded-md shadow">
                <span className="block skew-x-[20deg] text-gray-800 truncate">
                  {item.name}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* FLOATING NEXT BUTTON */}
      <AnimatePresence>
        {activeId && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-4 left-0 right-0 z-50 flex justify-center px-4"
          >
            <button
              onClick={handleNext}
              className="w-full max-w-md py-4 rounded-2xl bg-green-500 hover:bg-green-600 text-white font-semibold shadow-lg"
            >
              Next
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CONFIRM MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50">
          <div className="bg-white w-full sm:max-w-md rounded-t-2xl p-5">
            <h2 className="text-xl font-bold mb-4 text-center">
              Confirm Your Vote
            </h2>

            <ul className="space-y-2">
              {Object.entries(selected).map(([titleId, person]) => {
                const title = steps.find((s) => s.id === titleId);
                return (
                  <li key={titleId} className="flex justify-between border-b">
                    <span>{title?.title}</span>
                    <span>{person.name}</span>
                  </li>
                );
              })}
            </ul>

            <div className="flex gap-3 mt-6">
              {submitLoading ? (
                <div className="flex items-center justify-end w-full">
                  <HashLoader color="#26c017" size={20} speedMultiplier={3} />
                </div>
              ) : (
                <>
                  {" "}
                  <button
                    onClick={handleCancel}
                    className="flex-1 bg-gray-300 py-3 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="flex-1 bg-blue-600 text-white py-3 rounded-lg"
                  >
                    Submit
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
