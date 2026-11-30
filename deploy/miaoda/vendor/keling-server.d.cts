import type { Request, Response } from 'express';
export const app: (req: Request, res: Response, next: () => void) => void;
export const publicGenerationError:(error:unknown,stage?:'research'|'compose'|'review'|'visual_prepare'|'artwork'|'finalize',fallbackCode?:string)=>Error&{code:string;status:number;failure:{code:string;stage?:string;message:string;suggestion:string;retryable:boolean;category:string}};
export type NativePlanetInput = {subject:string;level:string;goal:string;contextMode:'auto'|'general'|'internet_culture';questionCount:6|12|18;recovery?:{clarification:string;anchorUrls:string[]};previousOutput?:string;validationFeedback?:string;research:{status:'grounded'|'insufficient'|'unavailable';intent:string;sources:{id:string;title:string;url:string;snippet:string;publishedAt?:string}[];searchedAt:string;queries:string[];summary?:string}};
export const registerLearningPlanetGenerator: (generator: (input: NativePlanetInput, signal: AbortSignal) => Promise<unknown>) => void;
export const registerLearningQuestionGenerator: (generator: (input:NativePlanetInput & {lesson:string;question:unknown;instruction:string}, signal:AbortSignal)=>Promise<unknown>)=>void;
export type NativePlanetDiagramTone='ink'|'mint'|'gold'|'paper';
export type NativePlanetDiagramElement=
 |{kind:'rect';x:number;y:number;width:number;height:number;tone:NativePlanetDiagramTone}
 |{kind:'ellipse';cx:number;cy:number;rx:number;ry:number;tone:NativePlanetDiagramTone}
 |{kind:'line';x1:number;y1:number;x2:number;y2:number;tone:NativePlanetDiagramTone;arrow?:boolean}
 |{kind:'polyline';points:{x:number;y:number}[];tone:NativePlanetDiagramTone;closed?:boolean}
 |{kind:'text';x:number;y:number;text:string;tone:NativePlanetDiagramTone;size:'small'|'normal'|'large';align:'start'|'middle'|'end'};
export type NativePlanetQuestionMaterials={links?:{sourceId:string;label:string;excerpt:string}[];diagram?:{title:string;description:string;elements:NativePlanetDiagramElement[]}};
export type NativePlanetQuestion={id:string;kind?:'single_choice'|'multiple_choice'|'true_false'|'fill_blank'|'ordering'|'short_answer';prompt:string;options:string[];answerIndex:number;answerIndices?:number[];acceptedAnswers?:string[];referenceAnswer?:string;rubric?:string[];explanation:string;materials?:NativePlanetQuestionMaterials};
export type QuestionGenerationInput=NativePlanetInput&{lesson:string;question:NativePlanetQuestion;instruction:string};
export const registerLearningSimilarQuestionsGenerator: (generator:(input:QuestionGenerationInput,signal:AbortSignal)=>Promise<unknown>)=>void;
export const registerTopicResearchProvider: (provider:(query:string,signal:AbortSignal)=>Promise<unknown>)=>void;
export const registerPlanetArtworkGenerator: (generator:(prompt:string,signal:AbortSignal,referenceImages?:string[])=>Promise<string>)=>void;
export const registerPlanetContentReviewer: (reviewer:(draft:unknown,signal:AbortSignal,scopeQuestionId?:string,repair?:{previousOutput:unknown;validationFeedback:string})=>Promise<unknown>)=>void;
export type PlanetVisualInput={subject:string;meaning:string;instruction:string;research:NativePlanetInput['research'];references:{sourceId:string;pageUrl:string;imageUrl:string;alt:string}[];previousOutput?:string;validationFeedback?:string};
export const registerPlanetVisualDesigner: (designer:(input:PlanetVisualInput,signal:AbortSignal)=>Promise<unknown>)=>void;
export type NativeAiMessage = { role: 'system' | 'user' | 'assistant'; content: string };
export type NativeAiRequest = { messages: NativeAiMessage[]; maxOutputTokens: number; signal: AbortSignal; purpose?: 'study-plan' };
export type NativeAiResult = { content: string; usage?: { inputTokens?: number; outputTokens?: number } };
export const registerNativeAiBridge: (bridge: { providerId: 'miaoda'; name: '妙搭公共模型'; modelId: 'miaoda-chat'; publicEnabled: boolean; complete: (request: NativeAiRequest) => Promise<NativeAiResult> }) => void;
export type TeachbackFileParseInput = { format:'DOCX'|'PNG'|'JPEG';bytes:Buffer;name:string;fileHash:string };
export const registerTeachbackFileParser:(parser:{formats:('DOCX'|'PNG'|'JPEG')[];publicEnabled:boolean;parse:(input:TeachbackFileParseInput,signal:AbortSignal)=>Promise<{text:string;parserVersion:string;extraction:'text'|'vision'}>})=>void;
export const publicTeachbackAttachmentError:(error:unknown)=>Error&{code:string;status:number};
