import { calibrationRuntime } from '../generated/skeleton-medial.js';
export interface CalibrationPart {
    role: string;
    type: string;
    positions: number[];
    side: string;
    opaquePixels?: number;
    bounds?: number[];
    centroid?: number[];
    id?: string;
    indices?: number[];
}
export function skeletonCalibration(input: CalibrationPart[]): {
    anchors: number[];
    head: number[];
    roll: number;
} {
    const preset = input.filter((p) => p.type === 'PRESET');
    if (!preset.length)
        throw new RangeError('No calibration artwork');
    return JSON.parse(calibrationRuntime(JSON.stringify(preset))) as {
        anchors: number[];
        head: number[];
        roll: number;
    };
}
