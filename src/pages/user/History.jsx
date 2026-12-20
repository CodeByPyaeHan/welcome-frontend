import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaCheck } from "react-icons/fa";
import { voteAPI } from "../../services/api";
import { imageUrl } from "../../services/imageUrl";
import { showToast } from "../../components/utils/Toast";
import { HashLoader } from "react-spinners";

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH HISTORY ================= */
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await voteAPI.myVote(); // GET /votes/me
        setHistory(res.result);
      } catch (err) {
        showToast("Failed to load vote history", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return (
      <>
        <div className="flex justify-center items-center ">
          <HashLoader color="#26c017" speedMultiplier={3} />
        </div>
      </>
    );
  }

  return (
    <section>
      <div className="container pb-14 pt-16">
        <motion.h1
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-lg font-bold text-gray-700 text-left pb-3"
        >
          History
        </motion.h1>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {history.map((vote) => {
            const contestant = vote.contestantId;
            const title = vote.titleId;

            const lastImage =
              imageUrl(
                contestant?.voteImage ||
                  contestant?.images?.[contestant.images.length - 1]
              ) || "/images/placeholder.png";

            return (
              <motion.div
                key={vote._id}
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="bg-[#f4f4f4] rounded-2xl flex flex-col gap-2 items-center justify-center p-4 py-7 hover:bg-white hover:scale-110 duration-300 hover:shadow-2xl"
              >
                {/* TITLE */}
                <div className="font-semibold">{title?.name}</div>

                {/* IMAGE */}
                <div className="text-4xl mb-2 flex justify-center">
                  <div className="relative w-20 h-20">
                    <img
                      src={lastImage}
                      alt={contestant?.name}
                      className="w-20 h-20 rounded-full border-4 border-green-500 object-cover object-top"
                    />

                    {/* CHECK ICON */}
                    <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-1 border-2 border-white flex items-center justify-center">
                      <FaCheck className="w-3 h-3" />
                    </div>
                  </div>
                </div>

                {/* STATUS / NUMBER (optional) */}
                <h1 className="text-lg font-semibold text-center">
                  {contestant?.code}
                </h1>

                {/* CONTESTANT NAME */}
                <h1 className="text-[10px] text-center px-3">
                  {contestant?.name}
                </h1>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default History;
