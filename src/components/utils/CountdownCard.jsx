import { useCallback, useEffect, useRef, useState } from "react";
import { MdHowToVote } from "react-icons/md";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { eventAPI } from "../../services/api";
import { showToast } from "./Toast";
import { motion } from "framer-motion";

/**
 * Difference between the server clock and the device clock. Every tick is
 * computed from the real elapsed time plus this offset, so the countdown
 * cannot drift (previously it added exactly one second per interval, which
 * lost time whenever the browser throttled timers).
 */
const formatRemaining = (targetMs, nowMs) => {
  const diff = targetMs - nowMs;
  if (diff <= 0) return null;

  return {
    days: String(Math.floor(diff / 86400000)).padStart(2, "0"),
    hours: String(Math.floor((diff / 3600000) % 24)).padStart(2, "0"),
    minutes: String(Math.floor((diff / 60000) % 60)).padStart(2, "0"),
    seconds: String(Math.floor((diff / 1000) % 60)).padStart(2, "0"),
  };
};

export default function CountdownCard() {
  const { user } = useAuth();

  const [event, setEvent] = useState(null); // { start: ms, end: ms }
  const [timeLeft, setTimeLeft] = useState(null);
  const [status, setStatus] = useState("loading");
  const [offset, setOffset] = useState(0);
  // Once a schedule has been loaded, a failed background refresh must not
  // replace a perfectly good countdown with an error card.
  const hasSchedule = useRef(false);

  const fetchTime = useCallback(async (showError = false) => {
    try {
      const res = await eventAPI.getTime();
      const { start_time, end_time, server_time } = res.result || {};

      const serverNow = new Date(server_time).getTime();
      const start = new Date(start_time).getTime();
      const end = new Date(end_time).getTime();

      if ([serverNow, start, end].some((value) => Number.isNaN(value))) {
        throw new Error("Invalid event schedule");
      }

      hasSchedule.current = true;
      setOffset(serverNow - Date.now());
      setEvent({ start, end });
      setStatus("ready");
    } catch (err) {
      console.error(err);
      if (!hasSchedule.current) setStatus("error");
      if (showError) showToast("Failed to load event time", "error");
    }
  }, []);

  // Fetch once, then refresh whenever the tab becomes active again so a
  // laptop that slept overnight does not show a stale countdown.
  useEffect(() => {
    fetchTime(true);

    const onFocus = () => fetchTime();
    const onVisibility = () => {
      if (document.visibilityState === "visible") fetchTime();
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [fetchTime]);

  useEffect(() => {
    if (!event) return;

    const tick = () => {
      const now = Date.now() + offset;

      if (now < event.start) {
        setStatus("before");
        setTimeLeft(formatRemaining(event.start, now));
      } else if (now <= event.end) {
        setStatus("active");
        setTimeLeft(formatRemaining(event.end, now));
      } else {
        setStatus("ended");
        setTimeLeft(null);
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [event, offset]);

  const handleVoteClick = () => {
    if (status === "before") {
      showToast("The event has not started yet.", "warning");
    }
  };

  return (
    <div className="max-w-md mx-auto md:mr-10 md:mt-10 p-6 bg-gradient-to-b from-amber-600 to-amber-300 rounded-3xl shadow-lg text-center">
      {status === "loading" && (
        <h2 className="text-xl font-semibold mb-5">Loading event time…</h2>
      )}
      {status === "error" && (
        <>
          <h2 className="text-xl font-semibold mb-3">Event time unavailable</h2>
          <button
            onClick={() => fetchTime(true)}
            className="bg-cyan-400 px-4 py-2 rounded-lg hover:bg-cyan-500 transition"
          >
            Try again
          </button>
        </>
      )}
      {status === "before" && (
        <h2 className="text-xl font-semibold mb-5">Event Starts In</h2>
      )}
      {status === "active" && (
        <h2 className="text-xl font-semibold mb-5">Voting Ends In</h2>
      )}
      {status === "ended" && (
        <h2 className="text-xl font-semibold mb-5">Event Ended</h2>
      )}

      {timeLeft && (
        <div className="flex justify-center gap-3 mb-5">
          {Object.entries(timeLeft).map(([k, v]) => (
            <div key={k} className="bg-white rounded-lg p-3 shadow">
              <div className="text-2xl font-bold">{v}</div>
              <div className="text-xs capitalize">{k}</div>
            </div>
          ))}
        </div>
      )}

      {status === "ended" ? (
        <p className="text-sm font-medium">⛔ Voting has ended.</p>
      ) : status === "before" || status === "active" ? (
        <>
          <p className="text-sm font-medium">Your vote matters!</p>
          <p className="text-sm">Support your favorites.</p>
        </>
      ) : null}

      {user?.status === 0 &&
        (status === "active" ? (
          <Link
            to="/vote"
            className="inline-flex mt-3 items-center gap-2 bg-cyan-400 px-3 py-2 rounded-lg hover:bg-cyan-500 transition"
          >
            <motion.span className="animate-heartbeat inline-flex">
              <MdHowToVote className="w-5 h-5 " />
              <span className="font-medium">Vote Now</span>
            </motion.span>
          </Link>
        ) : status === "before" ? (
          <button
            onClick={handleVoteClick}
            className="inline-flex mt-3 items-center gap-2 bg-gray-400 px-3 py-2 rounded-lg cursor-not-allowed animate-[heartbeat_1.5s_ease-in-out_infinite]"
          >
            <MdHowToVote className="w-5 h-5" />
            Vote Now
          </button>
        ) : null)}
    </div>
  );
}
