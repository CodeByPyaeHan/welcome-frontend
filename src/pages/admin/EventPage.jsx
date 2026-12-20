import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Calendar, Clock, Save, CalendarRange } from "lucide-react";
import { eventAPI } from "../../services/api";
import { useEventStatus } from "../../context/EventStatusContext";
import { motion } from "motion/react";
import { showToast } from "../../components/utils/Toast";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { HashLoader } from "react-spinners";

dayjs.extend(utc);
dayjs.extend(timezone);

const DEFAULT_YEAR_LABEL = "2025-2026";

const emptyEvent = {
  start_at: "",
  end_at: "",
  isEventActive: true,
  yearLabel: DEFAULT_YEAR_LABEL,
};

export default function EventPage() {
  const { refresh: refreshEventStatus } = useEventStatus();
  const [event, setEvent] = useState(emptyEvent);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false); // saving/loading button state
  const [savingActive, setSavingActive] = useState(false);
  const [loadingData, setLoadingData] = useState(true); // initial fetch loading

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingData(true);
        const res = await eventAPI.get();
        setEvent({
          start_at: dayjs
            .utc(res.result.start_at)
            .tz("Asia/Yangon")
            .format("YYYY-MM-DDTHH:mm"),
          end_at: dayjs
            .utc(res.result.end_at)
            .tz("Asia/Yangon")
            .format("YYYY-MM-DDTHH:mm"),
          isEventActive: res.result.isEventActive !== false,
          yearLabel: res.result.yearLabel || DEFAULT_YEAR_LABEL,
        });
      } catch (err) {
        showToast("Failed to load event data", "error");
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const payload = {
        start_at: dayjs.tz(event.start_at, "Asia/Yangon").utc().toISOString(),
        end_at: dayjs.tz(event.end_at, "Asia/Yangon").utc().toISOString(),
        isEventActive: event.isEventActive,
        yearLabel: event.yearLabel.trim() || DEFAULT_YEAR_LABEL,
      };
      const res = await eventAPI.update(payload);
      showToast(res.msg, "success");
      setEvent((prev) => ({
        ...prev,
        yearLabel: res.result?.yearLabel || payload.yearLabel,
        isEventActive: res.result?.isEventActive !== false,
      }));
      await refreshEventStatus();
      setIsEditing(false);
    } catch (err) {
      showToast(err?.message || "Save failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (checked) => {
    const previous = event.isEventActive;
    setEvent((prev) => ({ ...prev, isEventActive: checked }));
    setSavingActive(true);
    try {
      const res = await eventAPI.update({ isEventActive: checked });
      setEvent((prev) => ({
        ...prev,
        isEventActive: res.result?.isEventActive !== false,
      }));
      await refreshEventStatus();
      showToast(
        checked
          ? "Availability API now returns true"
          : "Availability API now returns false",
        "success"
      );
    } catch (err) {
      setEvent((prev) => ({ ...prev, isEventActive: previous }));
      showToast(err?.message || "Update failed", "error");
    } finally {
      setSavingActive(false);
    }
  };

  const handleChange = (field, value) => {
    setEvent({ ...event, [field]: value });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="p-6 space-y-6"
    >
      <div>
        <h1 className="text-3xl text-emerald-500 font-bold">
          Event Management
        </h1>
        <p className="text-muted-foreground mt-1">
          Control event availability, the displayed year, and voting times
        </p>
      </div>
      {loadingData ? (
        <div className="flex justify-center items-center h-screen">
          <HashLoader color="#26c017" size={50} speedMultiplier={3} />
        </div>
      ) : (
        <>
          <Card className="max-w-2xl bg-white rounded-2xl shadow-lg border-2 border-emerald-100">
            <CardHeader>
              <CardTitle>Event Availability</CardTitle>
              <CardDescription>
                This switch is the value returned by the public{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                  GET /api/event/availability
                </code>{" "}
                endpoint for other applications. The welcome page, voting and
                public screens in this project stay usable whether it is on or
                off. The schedule below still controls when voting is open.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className={`flex flex-col gap-5 rounded-2xl border-2 p-5 sm:flex-row sm:items-center sm:justify-between ${
                  event.isEventActive
                    ? "border-emerald-300 bg-emerald-50"
                    : "border-amber-300 bg-amber-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`inline-block h-3 w-3 shrink-0 rounded-full ${
                      event.isEventActive ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  <div>
                    <p className="text-base font-semibold text-slate-900">
                      {event.isEventActive
                        ? "Event is available"
                        : "Event is unavailable"}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {event.isEventActive
                        ? "The availability API returns true."
                        : "The availability API returns false."}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-auto">
                  {savingActive && (
                    <HashLoader color="#26c017" size={18} speedMultiplier={3} />
                  )}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={event.isEventActive}
                    aria-label="Toggle event availability"
                    disabled={savingActive}
                    onClick={() =>
                      handleToggleActive(!event.isEventActive)
                    }
                    className={`relative inline-flex h-9 w-16 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-inner transition-colors duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-60 ${
                      event.isEventActive ? "bg-emerald-500" : "bg-slate-400"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
                        event.isEventActive
                          ? "translate-x-8"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                  <span
                    className={`w-24 text-sm font-semibold ${
                      event.isEventActive
                        ? "text-emerald-700"
                        : "text-slate-600"
                    }`}
                  >
                    {event.isEventActive ? "Available" : "Unavailable"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="max-w-2xl bg-white rounded-2xl shadow-lg">
            <CardHeader>
              <CardTitle>Event Details</CardTitle>
              <CardDescription>
                Set the year shown across the apps and the voting period
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label
                  htmlFor="year-label"
                  className="flex items-center gap-2"
                >
                  <CalendarRange className="w-4 h-4" />
                  Event Year Label
                </Label>
                <Input
                  id="year-label"
                  type="text"
                  placeholder={DEFAULT_YEAR_LABEL}
                  value={event.yearLabel}
                  onChange={(e) => handleChange("yearLabel", e.target.value)}
                  disabled={!isEditing || loading}
                  className="max-w-md"
                />
                <p className="text-xs text-muted-foreground">
                  Shown exactly as typed, e.g. 2025-2026.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="start-time" className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Voting Start Time
                </Label>

                <Input
                  id="start-time"
                  type="datetime-local"
                  value={event.start_at}
                  onChange={(e) => handleChange("start_at", e.target.value)}
                  disabled={!isEditing || loading}
                  className="max-w-md"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="end-time" className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Voting End Time
                </Label>

                <Input
                  id="end-time"
                  type="datetime-local"
                  value={event.end_at}
                  onChange={(e) => handleChange("end_at", e.target.value)}
                  disabled={!isEditing || loading}
                  className="max-w-md"
                />
              </div>

              <div className="flex gap-3 pt-4">
                {!isEditing ? (
                  <Button
                    onClick={() => setIsEditing(true)}
                    className="bg-emerald-400 hover:bg-cyan-500/90 cursor-pointer text-primary-foreground"
                  >
                    Edit Event
                  </Button>
                ) : (
                  <>
                    <Button
                      onClick={handleSave}
                      disabled={loading}
                      className="bg-cyan-400 hover:bg-emerald-500/90 cursor-pointer text-primary-foreground flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      {loading ? "Saving..." : "Save Changes"}
                    </Button>
                    <Button
                      className="hover:bg-yellow-300/90 cursor-pointer"
                      onClick={() => setIsEditing(false)}
                      variant="outline"
                      disabled={loading}
                    >
                      Cancel
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="max-w-2xl bg-white rounded-2xl shadow-lg">
            <CardHeader>
              <CardTitle>Event Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-muted-foreground">Availability</p>
                  <p
                    className={
                      event.isEventActive
                        ? "font-semibold text-emerald-600"
                        : "font-semibold text-red-600"
                    }
                  >
                    {event.isEventActive ? "Active" : "Not available"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Year Label</p>
                  <p>{event.yearLabel}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Start Date</p>
                  <p>{new Date(event.start_at).toLocaleString()}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">End Date</p>
                  <p>{new Date(event.end_at).toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </motion.div>
  );
}
