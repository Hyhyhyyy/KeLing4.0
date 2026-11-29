import { AIError } from '../ai/catalog';
import { generationFailure, type GenerationFailure } from '@keling/shared';

type PlanetFailureDiagnostic = {
  stage:'structure'|'content-review';
  reason:string;
  attempt?:1|2;
  phase?:'initial'|'format-repair';
  problems?:{path:(string|number)[];code:string}[];
  issueCodes?:string[];
  shape?:{regions:number|null;questions:(number|null)[];graphNodes:number|null;graphEdges:number|null};
};

/** Only fixed categories, schema paths and counts; never model content or provider errors. */
export class PlanetDiagnosticError extends AIError {
  failure?:GenerationFailure;
  constructor(code:string,message:string,status:number,readonly diagnostic:PlanetFailureDiagnostic){super(code,message,status);}
}

export function diagnosticForJob(error:unknown){
  return error instanceof PlanetDiagnosticError?error.diagnostic:undefined;
}

/** Persist only validated category names, never issue explanations or quoted source text. */
export function contentReviewError(issues:{code:string}[],message:string){
 const issueCodes=generationFailure('CONTENT_REVIEW_FAILED',undefined,issues.map(issue=>issue.code)).reasons??[];
 return new PlanetDiagnosticError('CONTENT_REVIEW_FAILED',message,422,{stage:'content-review',reason:'content_issues',issueCodes});
}
