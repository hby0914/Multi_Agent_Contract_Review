import { diffChars, type Change } from "diff";

export interface DiffResult {
    value: string;
    added?: boolean;
    removed?: boolean;
}

/**
 * 计算两个字符串之间的字符级差异
 */
export function computeTextDiff(oldText: string, newText: string): DiffResult[] {
    if (!oldText) return [{ value: newText, added: true }];
    if (!newText) return [{ value: oldText, removed: true }];

    return diffChars(oldText, newText);
}
