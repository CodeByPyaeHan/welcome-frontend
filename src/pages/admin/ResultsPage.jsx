import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Cell,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { motion } from "motion/react";
import { resultAPI, titleAPI } from "../../services/api";
import { imageUrl } from "../../services/imageUrl";
import { HashLoader } from "react-spinners";

const gradientColors = [
  "from-violet-500 to-cyan-400",
  "from-fuchsia-500 to-red-300",
  "from-cyan-600 to-gray-600",
  "from-amber-600 to-teal-600",
  "from-gray-200 to-teal-600",
  "from-indigo-200 to-lime-600",
];

const barColors = [
  "#c16b13",
  "#7d9bc0",
  "#ec4899",
  "#8b5cf6",
  "#14b8a6",
  "#0ea5e9",
  "#be2c58",
  "#c5adf0",
  "#002554",
  "#c16b13",
  "#8332a7",
  "#f27f81",
];

export default function ResultsPage() {
  const [titles, setTitles] = useState([]);
  const [activeTitle, setActiveTitle] = useState(null);

  const [ranking, setRanking] = useState([]);
  const [barData, setBarData] = useState([]);
  const [lineData, setLineData] = useState([]);
  const [selectedContestant, setSelectedContestant] = useState(null);

  const [loadingTitles, setLoadingTitles] = useState(true);
  const [loadingRanking, setLoadingRanking] = useState(false);
  const [loadingLine, setLoadingLine] = useState(false);
  const [rankingWithImages, setRankingWithImages] = useState([]);

  /* ================= LOAD TITLES ================= */
  useEffect(() => {
    const loadTitles = async () => {
      try {
        setLoadingTitles(true);
        const res = await titleAPI.getAll();
        setTitles(res.result);
        setActiveTitle(res.result[0]);
      } catch (err) {
        console.error("Failed to load titles", err);
      } finally {
        setLoadingTitles(false);
      }
    };
    loadTitles();
  }, []);

  /* ================= LOAD TITLE DATA ================= */
  useEffect(() => {
    if (!activeTitle) return;

    const loadTitleData = async () => {
      try {
        setLoadingRanking(true);
        const [rankRes, barRes] = await Promise.all([
          resultAPI.getRanking(activeTitle._id),
          resultAPI.getBar(activeTitle._id),
        ]);

        const rankingImages = rankRes.result.map((r) => ({
          ...r,
          image:
            imageUrl(
              r.voteImage ||
                (r.images?.length ? r.images[r.images.length - 1] : null)
            ) || "/images/placeholder.png",
        }));

        setRankingWithImages(rankingImages);

        setBarData(barRes.result);

        if (rankRes.result.length > 0) {
          setSelectedContestant(rankRes.result[0]);
        } else {
          setSelectedContestant(null);
        }
      } catch (err) {
        console.error("Failed to load ranking or bar data", err);
      } finally {
        setLoadingRanking(false);
      }
    };

    loadTitleData();
  }, [activeTitle]);

  /* ================= LOAD LINE CHART ================= */
  useEffect(() => {
    if (!activeTitle || !selectedContestant) return;

    const loadLine = async () => {
      try {
        setLoadingLine(true);
        const res = await resultAPI.getLine(
          activeTitle._id,
          selectedContestant.contestantId
        );
        setLineData(res.result);
      } catch (err) {
        console.error("Failed to load line chart data", err);
      } finally {
        setLoadingLine(false);
      }
    };

    loadLine();
  }, [activeTitle, selectedContestant]);

  const getRank = (i) => {
    if (i === 0) return "1st";
    if (i === 1) return "2nd";
    if (i === 2) return "3rd";
    return `${i + 1}th`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 space-y-6"
    >
      {/* ===== TITLES ===== */}
      {loadingTitles ? (
        <div className="flex justify-center items-center h-32">
          <HashLoader color="#26c017" size={40} speedMultiplier={3} />
        </div>
      ) : (
        <div className="grid grid-cols-6 gap-3">
          {titles.map((t, i) => (
            <div
              key={t._id}
              onClick={() => setActiveTitle(t)}
              className={`cursor-pointer bg-gradient-to-br ${
                activeTitle?._id === t._id
                  ? "from-emerald-600 to-emerald-600"
                  : gradientColors[i % gradientColors.length]
              } text-white text-center rounded-2xl shadow-lg`}
            >
              <h3 className="p-2 font-bold">{t.name}</h3>
            </div>
          ))}
        </div>
      )}

      {/* ===== RANKING TABLE ===== */}
      <div className="bg-white rounded-2xl shadow-lg p-2">
        {loadingTitles || loadingRanking ? (
          <div className="flex justify-center items-center h-64">
            <HashLoader color="#26c017" size={50} speedMultiplier={3} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rank</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Contestant No.</TableHead>
                  <TableHead>Votes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rankingWithImages.map((r, i) => (
                  <TableRow
                    key={r.contestantId}
                    onClick={() => setSelectedContestant(r)}
                    className={`cursor-pointer ${
                      selectedContestant?.contestantId === r.contestantId
                        ? "bg-emerald-200 "
                        : ""
                    }`}
                  >
                    <TableCell>{getRank(i)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <img
                          src={r.image}
                          className="w-12 h-12 border-1 border-gray-700 rounded-full object-cover object-top"
                        />
                        <span>{r.name}</span>
                      </div>
                    </TableCell>

                    <TableCell>{r.code}</TableCell>
                    <TableCell>{r.totalVotes}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* ===== BAR CHART ===== */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-gray-800 mb-4">Voting analytics</h3>
        {loadingTitles || loadingRanking ? (
          <div className="flex justify-center items-center h-96">
            <HashLoader color="#26c017" size={50} speedMultiplier={3} />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="contestantName"
                angle={-30}
                textAnchor="end"
                interval={0}
                height={120}
              />
              <YAxis />
              <Tooltip />
              <Bar dataKey="amount" radius={[6, 6, 0, 0]} barSize={40}>
                {barData.map((_, i) => (
                  <Cell key={i} fill={barColors[i % barColors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ===== LINE CHART ===== */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="mb-4 font-semibold">
          {selectedContestant?.name || "No contestant selected"} – Voting
          Sources
        </h3>
        {loadingTitles || loadingLine || !selectedContestant ? (
          <div className="flex justify-center items-center h-64">
            <HashLoader color="#26c017" size={50} speedMultiplier={3} />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </motion.div>
  );
}
