const internalCourseCodes = new Set(['AI_PLANET', 'SAMPLE', 'BINARY_TREE_SAMPLE']);

export function isInternalCourseCode(code: string | null | undefined): boolean {
  return !!code && internalCourseCodes.has(code);
}
