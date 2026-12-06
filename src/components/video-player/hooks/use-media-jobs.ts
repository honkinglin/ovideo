import { useCallback, useRef, useState } from "react"
import { cancelJob, engineReady, JobCancelled } from "../media-engine"
import { cancelTranscription } from "../transcribe"
import { cancelTranslation } from "../translate"

export type JobKind = "convert" | "clip" | "transcribe" | "translate"
/** What the job is doing right now, when it has several steps. */
export type JobStage = "audio" | "model" | "speech" | "translator" | "translate"
export type Job = { kind: JobKind; name: string; phase: "loading" | "running"; progress: number | null; slow: boolean; stage?: JobStage }
export type JobReporter = { progress: (ratio: number | null) => void; slow: () => void; running: () => void; stage: (stage: JobStage, ratio?: number | null) => void }
export type JobOutcome<T> = { ok: true; value: T } | { ok: false; reason: "busy" | "cancelled" | "failed"; error?: unknown }

/** One media job at a time, with progress for the job panel. */
export function useMediaJobs() {
  const [job, setJob] = useState<Job | null>(null)
  const active = useRef(false)

  const run = useCallback(async <T,>(kind: JobKind, name: string, task: (report: JobReporter) => Promise<T>): Promise<JobOutcome<T>> => {
    if (active.current) return { ok: false, reason: "busy" }
    active.current = true
    setJob({ kind, name, phase: kind === "translate" || engineReady() ? "running" : "loading", progress: null, slow: false })
    const update = (patch: Partial<Job>) => setJob((current) => current && { ...current, ...patch })
    const report: JobReporter = {
      progress: (progress) => update({ phase: "running", progress }),
      slow: () => update({ slow: true }),
      running: () => update({ phase: "running" }),
      stage: (stage, progress = null) => update({ phase: "running", stage, progress }),
    }
    try {
      return { ok: true, value: await task(report) }
    } catch (error) {
      return error instanceof JobCancelled ? { ok: false, reason: "cancelled" } : { ok: false, reason: "failed", error }
    } finally {
      active.current = false
      setJob(null)
    }
  }, [])

  const cancel = useCallback(() => {
    cancelTranscription()
    cancelTranslation()
    void cancelJob()
  }, [])

  return { job, run, cancel }
}
