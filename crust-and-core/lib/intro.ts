"use client";
import { useSyncExternalStore } from "react";
// Shared "intro finished" signal: the preloader flips it, the hero waits for it (same idea as the old body.ready class).
let ready = false; const subs = new Set<() => void>();
export const markReady = () => { if (ready) return; ready = true; subs.forEach((f) => f()); };
export const useIntroReady = () => useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => ready, () => false);
