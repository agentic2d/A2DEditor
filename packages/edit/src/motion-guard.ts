import { evaluateMotionConstraints, type MotionConstraintReport } from '../../eval/src/motion-constraints';
import type { EditorDocument } from '../../model/src/document';
import { getMotionConstraints } from '../../model/src/motion-constraints';

// Only compare validated, JSON-shaped motion/constraint records. An unrelated
// parameter edit may have rebuilt every curve without changing any of its keys.
function sameRecord(a: unknown, b: unknown): boolean {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b))
        return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length &&
        keys.every(k => Object.hasOwn(b, k) &&
            sameRecord((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

export class MotionConstraintError extends RangeError {
    constructor(message: string, readonly report?: MotionConstraintReport) {
        super(message);
        this.name = 'MotionConstraintError';
    }
}

function feedback(report: MotionConstraintReport): string {
    const details = report.violations.map(v => {
        const rule = v.code === 'hand-face'
            ? `手掌碰到脸部，最大重叠比例 ${Number((100 * v.peak).toFixed(4))}%`
            : `手掌高于肩部，最多超出 ${v.peak} 像素`;
        return `${v.side}（${v.mesh}）从 ${v.firstSeconds} 秒到 ${v.lastSeconds} 秒${rule}，峰值在 ${v.peakSeconds} 秒。`;
    });
    return `动作「${report.motion}」未通过检查，整批更改未提交。${details.join('')}请调整对应时段的手臂关键帧和插值，再重新提交整批更改。`;
}

/** Check only the final, validated candidate. Never publish an intermediate pose. */
export function checkMcpMotionChanges(before: EditorDocument, after: EditorDocument): void {
    const current = getMotionConstraints(before);
    const rules = getMotionConstraints(after);
    if (current && !sameRecord(current, rules)) {
        throw new MotionConstraintError('本次操作会修改或移除工程的动作约束，整批更改未提交。请保留当前规则和绑定，规则只能由用户在编辑器中设置。');
    }
    if (!rules?.enabled || before.authoring?.motions === after.authoring?.motions) return;
    const previous = new Map(before.authoring?.motions?.map(m => [m.id, m]));
    for (const clip of after.authoring?.motions ?? []) {
        if (sameRecord(previous.get(clip.id), clip)) continue;
        let report: MotionConstraintReport;
        try {
            report = evaluateMotionConstraints(after, clip.id, rules);
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            throw new MotionConstraintError(`无法校验动作「${clip.id}」，整批更改未提交。${reason}。请检查模型绑定和动作数据后重新提交。`);
        }
        if (!report.accepted) throw new MotionConstraintError(feedback(report), report);
    }
}

/** Loading an existing workspace is allowed, including its legacy motions.
 * When replacing a protected rig, enforce the active rules before swapping state.
 */
export function checkMcpReplacement(before: EditorDocument, after: EditorDocument): void {
    if (getMotionConstraints(before)?.enabled)
        checkMcpMotionChanges(before, after);
}
