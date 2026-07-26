import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { type Job, type JobStatus, type Role, STATUS_FLOW } from "./agrilink-data";

type State = {
  role: Role;
  name: string;
  jobs: Job[];
};

const STORAGE_KEY = "agrilink-state-v1";

const defaultState: State = { role: "farmer", name: "Njeri Mwangi", jobs: [] };

type Ctx = State & {
  hydrated: boolean;
  setRole: (role: Role) => void;
  setName: (name: string) => void;
  addJob: (job: Job) => void;
  advance: (id: string) => void;
  setStatus: (id: string, status: JobStatus) => void;
  rate: (id: string, rating: number, review: string) => void;
};

const StoreContext = createContext<Ctx | null>(null);

export function AgriLinkProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(defaultState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...defaultState, ...(JSON.parse(raw) as State) });
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable */
    }
  }, [state, hydrated]);

  const setRole = useCallback((role: Role) => setState((s) => ({ ...s, role })), []);
  const setName = useCallback((name: string) => setState((s) => ({ ...s, name })), []);
  const addJob = useCallback(
    (job: Job) => setState((s) => ({ ...s, jobs: [job, ...s.jobs] })),
    [],
  );

  const setStatus = useCallback((id: string, status: JobStatus) => {
    setState((s) => ({
      ...s,
      jobs: s.jobs.map((j) =>
        j.id === id ? { ...j, status, history: [...j.history, { status, at: Date.now() }] } : j,
      ),
    }));
  }, []);

  const advance = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      jobs: s.jobs.map((j) => {
        if (j.id !== id) return j;
        const i = STATUS_FLOW.indexOf(j.status);
        if (i < 0 || i >= STATUS_FLOW.length - 1) return j;
        const status = STATUS_FLOW[i + 1];
        return { ...j, status, history: [...j.history, { status, at: Date.now() }] };
      }),
    }));
  }, []);

  const rate = useCallback((id: string, rating: number, review: string) => {
    setState((s) => ({
      ...s,
      jobs: s.jobs.map((j) => (j.id === id ? { ...j, rating, review } : j)),
    }));
  }, []);

  const value = useMemo<Ctx>(
    () => ({ ...state, hydrated, setRole, setName, addJob, advance, setStatus, rate }),
    [state, hydrated, setRole, setName, addJob, advance, setStatus, rate],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useAgriLink() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useAgriLink must be used inside AgriLinkProvider");
  return ctx;
}
