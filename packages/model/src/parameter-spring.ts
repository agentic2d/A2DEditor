import type { EditorDocument } from './document';
export interface ParameterSpring {
    id: string;
    input: string;
    output: string;
    stiffness: number;
    damping: number;
    gain: number;
}
export function validateParameterSprings(doc: EditorDocument): void {
    const springs = doc.authoring?.parameterSprings;
    if (springs === undefined)
        return;
    if (!Array.isArray(springs) || springs.length > 32)
        throw new RangeError('Spring budget');
    const ids = new Set<string>(), outputs = new Set<string>();
    for (const spring of springs) {
        if (!spring ||
            typeof spring !== 'object' ||
            Object.keys(spring).sort().join('|') !==
                ['id', 'input', 'output', 'stiffness', 'damping', 'gain'].sort().join('|') ||
            typeof spring.id !== 'string' ||
            !spring.id ||
            spring.id.length > 64 ||
            ids.has(spring.id) ||
            outputs.has(spring.output) ||
            !doc.parameters.some((p) => p.id === spring.input) ||
            !doc.parameters.some((p) => p.id === spring.output) ||
            spring.input === spring.output ||
            !Number.isFinite(spring.stiffness) ||
            spring.stiffness < 0.01 ||
            spring.stiffness > 400 ||
            !Number.isFinite(spring.damping) ||
            spring.damping < 0 ||
            spring.damping > 40 ||
            !Number.isFinite(spring.gain) ||
            Math.abs(spring.gain) > 4)
            throw new RangeError('Invalid parameter spring');
        ids.add(spring.id);
        outputs.add(spring.output);
    }
    if (springs.some((spring) => outputs.has(spring.input)))
        throw new RangeError('Chained spring inputs unsupported');
}
