import type { PlanetDraft, PlanetSource } from './planet';

/** Teaching evidence is independent of practice scoring and mastery records. */
export type TeachbackPhase = 'explain' | 'clarify' | 'transfer' | 'review';
export type TeachbackInputPhase = Exclude<TeachbackPhase, 'review'>;
export type TeachbackEvidence = { kind: 'student' | 'lesson' | 'source'; id: string; quote: string };
export type TeachbackObservation = { text: string; evidence: TeachbackEvidence[] };
export type TeachbackReview = {
  explained: TeachbackObservation[];
  needsClarification: TeachbackObservation[];
  transfer: TeachbackObservation[];
  nextStep: string;
};
export type TeachbackAssistant = {
  reflection: string;
  question: string;
  focus: 'concept' | 'reasoning' | 'example' | 'boundary' | 'transfer';
  sourceIds: string[];
  evidence: TeachbackEvidence[];
  review?: TeachbackReview;
};
export type TeachbackTurn = {
  id: string;
  requestId: string;
  round: number;
  phase: TeachbackInputPhase;
  studentText: string;
  usedNotes: boolean;
  status: 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED';
  assistant?: TeachbackAssistant;
  error?: { code: string; message: string };
  createdAt: string;
  completedAt?: string;
};
export type TeachbackSource = {
  fingerprint: string;
  savedAt: string;
  lesson: string;
  objectives: string[];
  sources: PlanetSource[];
};
export type TeachbackSession = {
  id: string;
  planetId: string;
  regionId: string;
  subject: string;
  regionTitle: string;
  version: number;
  round: number;
  phase: TeachbackPhase;
  status: 'READY' | 'RUNNING';
  sourceStatus: 'CURRENT' | 'STALE' | 'SNAPSHOT';
  source: TeachbackSource;
  turns: TeachbackTurn[];
  createdAt: string;
  updatedAt: string;
  maxRounds: number;
};
export type TeachbackStartInput = {
  planetId?: string;
  preview?: { draft: PlanetDraft; draftToken: string };
  regionId: string;
  clientRequestId: string;
};
export type TeachbackTurnInput = {
  clientRequestId: string;
  expectedVersion: number;
  text: string;
  usedNotes: boolean;
};
export type TeachbackActionInput = { clientRequestId: string; expectedVersion: number };
export type TeachbackSessionResponse = { session: TeachbackSession; sessionToken?: string };
export const TEACHBACK_MAX_ROUNDS = 3;
export const TEACHBACK_MAX_TEXT = 4000;
