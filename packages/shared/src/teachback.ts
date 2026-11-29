import type { PlanetDraft, PlanetSource } from './planet';
import type { LearningNodeContent } from './learningProgress';

/** Teaching evidence is independent of practice scoring and mastery records. */
export type TeachbackPhase = 'explain' | 'clarify' | 'transfer' | 'review';
export type TeachbackInputPhase = Exclude<TeachbackPhase, 'review'>;
export type TeachbackEvidence = { kind: 'student' | 'lesson' | 'source' | 'node' | 'attachment'; id: string; quote: string };
export type TeachbackAttachmentFormat = 'TEXT' | 'MARKDOWN' | 'PDF' | 'DOCX' | 'PNG' | 'JPEG';
export type TeachbackAttachmentSpan = { id: string; ordinal: number; page: number | null; startUtf16: number; endUtf16: number; textHash: string };
/** Extracted content is user-provided reference material, never the student's explanation. */
export type TeachbackAttachment = {
  id: string; sessionId: string; name: string; format: TeachbackAttachmentFormat;
  status: 'PARSING' | 'READY' | 'FAILED' | 'CANCELLED'; fileHash: string; byteLength: number;
  content?: string; contentHash?: string; parserVersion?: string;
  extraction?: 'text' | 'vision'; spans: TeachbackAttachmentSpan[]; warnings: string[];
  error?: { code: string; message: string }; createdAt: string; completedAt?: string;
};
export type TeachbackAttachmentInput = {
  clientRequestId: string; name: string; format: TeachbackAttachmentFormat;
  /** UTF-8 TXT/MD only. Binary formats use strict base64 without a data-URL prefix. */
  text?: string; base64?: string;
};
export type TeachbackAttachmentSelection = { attachmentId: string; contentHash: string; spanIds: string[] };
export type TeachbackAttachmentSnapshot = {
  attachmentId: string; name: string; format: TeachbackAttachmentFormat; fileHash: string;
  contentHash: string; parserVersion: string; extraction: 'text' | 'vision';
  spans: { id: string; page: number | null; text: string; textHash: string }[];
  warnings: string[];
};
export type TeachbackAttachmentResponse = { attachment: TeachbackAttachment };
export type TeachbackAttachmentCapabilities = { formats: TeachbackAttachmentFormat[]; maxFileBytes: number; maxAttachments: number; maxSelectedChars: number };
export type TeachbackNodeAssessment = {
  nodeId:string;verdict:'demonstrated'|'needs_clarification'|'insufficient_evidence';reason:string;
  criteria:{kind:'concept'|'reasoning'|'transfer';supported:boolean;reason:string;evidence:TeachbackEvidence[]}[];
};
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
  nodeAssessment?:TeachbackNodeAssessment;
};
export type TeachbackTurn = {
  id: string;
  requestId: string;
  round: number;
  phase: TeachbackInputPhase;
  studentText: string;
  usedNotes: boolean;
  attachments?: TeachbackAttachmentSnapshot[];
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
  node?:LearningNodeContent&{courseId:string;fingerprint:string};
};
export type TeachbackSession = {
  id: string;
  planetId: string;
  courseId?:string;
  nodeId?:string;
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
  courseId?:string;
  nodeId?:string;
  /** Guest preview only: the current local graph node, bound into this session snapshot. */
  node?:LearningNodeContent;
  preview?: { draft: PlanetDraft; draftToken: string };
  regionId?: string;
  clientRequestId: string;
};
export type TeachbackTurnInput = {
  clientRequestId: string;
  expectedVersion: number;
  text: string;
  usedNotes: boolean;
  /** Only READY attachments owned by this session; selected spans are frozen by the server. */
  attachments?: TeachbackAttachmentSelection[];
};
export type TeachbackActionInput = { clientRequestId: string; expectedVersion: number };
export type TeachbackSessionResponse = { session: TeachbackSession; sessionToken?: string };
export const TEACHBACK_MAX_ROUNDS = 3;
export const TEACHBACK_MAX_TEXT = 4000;
export const TEACHBACK_ATTACHMENT_MAX_BYTES = 512 * 1024;
export const TEACHBACK_ATTACHMENT_MAX_COUNT = 3;
export const TEACHBACK_ATTACHMENT_MAX_SELECTED_CHARS = 6000;
export const teachbackAttachmentErrorMessages: Readonly<Record<string,string>> = {
  TEACHBACK_ATTACHMENT_INVALID:'文件内容与格式不符，请重新选择原文件',
  TEACHBACK_ATTACHMENT_TOO_LARGE:'文件超过读取范围，请压缩图片或按章节拆分',
  TEACHBACK_ATTACHMENT_UNSUPPORTED:'当前无法读取这种文件，可先使用 TXT、Markdown 或文字 PDF',
  TEACHBACK_ATTACHMENT_LIMIT:'本档案最多保留 30 份附件，请另开教学档案',
  TEACHBACK_ATTACHMENT_NOT_READY:'请等附件读取完成并预览后再发送讲解',
  TEACHBACK_ATTACHMENT_SELECTION_INVALID:'附件版本或片段未能对应，请重新预览选择',
  TEACHBACK_ATTACHMENT_SELECTION_LIMIT:'每次最多选 3 份附件、合计 6000 字元，请缩小本次讲解范围',
  TEACHBACK_ATTACHMENT_PARSE_FAILED:'未能可靠读取这份文件，请检查文件或改用文字内容；未将其作为教学依据',
  NO_TEXT:'未读到可用文字，请改用可辨认的图片或文字文件',
  PDF_TIMEOUT:'PDF 解析超时，请拆分文件后重试',
  PDF_PARSE_FAILED:'PDF 无法解析，请检查是否加密或损坏',
  CONTENT_TOO_LARGE:'提取文字超过 10 万字元，请按章节拆分',
  INVALID_RESPONSE:'文件读取结果不完整或格式异常，未作为教学依据，请重新解析',
};
