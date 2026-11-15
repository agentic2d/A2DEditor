export interface SkeletonCalibration {
    anchors: readonly number[];
    head: readonly number[];
    roll?: number;
}
export function validateSkeletonCalibration(v: SkeletonCalibration): void {
    if (!v ||
        Object.keys(v).some((k) => !['anchors', 'head', 'roll'].includes(k)) ||
        !Array.isArray(v.anchors) ||
        v.anchors.length !== 6 ||
        !Array.isArray(v.head) ||
        v.head.length !== 4 ||
        ![...v.anchors, ...v.head].every(Number.isFinite) ||
        v.anchors[2]! <= v.anchors[0]! ||
        v.anchors[3]! <= v.anchors[1]! ||
        (v.roll !== undefined && !Number.isFinite(v.roll)))
        throw new RangeError('Invalid skeleton calibration');
}
