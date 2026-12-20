import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { eventAPI } from "../services/api";

const DEFAULT_YEAR_LABEL = "2025-2026";

export const EventStatusContext = createContext(null);

const normalize = (result = {}) => ({
  isEventActive: result.isEventActive !== false,
  yearLabel: result.yearLabel || result.year_label || DEFAULT_YEAR_LABEL,
  startAt: result.startAt || result.start_time || null,
  endAt: result.endAt || result.end_time || null,
  serverTime: result.serverTime || result.server_time || null,
  votingOpen: Boolean(result.votingOpen),
});

/**
 * Public event status (no login needed). Loaded once for the whole app and
 * refreshed right after the admin saves an event change.
 */
export const EventStatusProvider = ({ children }) => {
  const [status, setStatus] = useState(() => normalize());
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await eventAPI.getStatus();
      setStatus(normalize(res?.result));
    } catch (err) {
      console.error("Failed to load event status", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ ...status, loading, refresh }),
    [status, loading, refresh]
  );

  return (
    <EventStatusContext.Provider value={value}>
      {children}
    </EventStatusContext.Provider>
  );
};

export const useEventStatus = () => {
  const value = useContext(EventStatusContext);
  if (!value) {
    throw new Error("useEventStatus must be used inside EventStatusProvider");
  }
  return value;
};
