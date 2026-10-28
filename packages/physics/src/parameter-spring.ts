import type { EditorDocument } from '../../model/src/document';
import { validateParameterSprings } from '../../model/src/parameter-spring';
export function sampleParameterSprings(doc: EditorDocument, time: number, inputs: Readonly<Record<string, number>> = {}) {
    validateParameterSprings(doc);
    if (!Number.isFinite(time) ||
        time < 0 ||
        time > 30 ||
        !inputs ||
        typeof inputs !== 'object' ||
        Array.isArray(inputs) ||
        Object.keys(inputs).length > 256)
        throw new RangeError('Simulation time/input budget');
    const parameters: Record<string, number> = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    const outputIds = new Set(doc.authoring?.parameterSprings?.map((s) => s.output));
    for (const [id, value] of Object.entries(inputs)) {
        const p = doc.parameters.find((p) => p.id === id);
        if (!p || outputIds.has(id) || !Number.isFinite(value) || value < p.min || value > p.max)
            throw new RangeError('Invalid simulation input');
        Object.defineProperty(parameters, id, {
            value,
            enumerable: true,
            writable: true,
            configurable: true,
        });
    }
    for (const spring of doc.authoring?.parameterSprings ?? []) {
        const input = doc.parameters.find((p) => p.id === spring.input)!;
        const output = doc.parameters.find((p) => p.id === spring.output)!;
        const value = parameters[input.id]!;
        const normalized = value === input.defaultValue
            ? 0
            : value > input.defaultValue
                ? (value - input.defaultValue) / (input.max - input.defaultValue)
                : (value - input.defaultValue) / (input.defaultValue - input.min);
        const drive = normalized * spring.gain;
        const target = Math.max(output.min, Math.min(output.max, output.defaultValue +
            drive *
                (drive >= 0 ? output.max - output.defaultValue : output.defaultValue - output.min)));
        let position = output.defaultValue, velocity = 0;
        const steps = Math.ceil(time * 120), dt = steps ? time / steps : 0;
        for (let i = 0; i < steps; i++) {
            velocity += (spring.stiffness * (target - position) - spring.damping * velocity) * dt;
            position += velocity * dt;
            if (position < output.min) {
                position = output.min;
                velocity = Math.max(0, velocity);
            }
            if (position > output.max) {
                position = output.max;
                velocity = Math.min(0, velocity);
            }
        }
        parameters[output.id] = Math.max(output.min, Math.min(output.max, Math.fround(position)));
    }
    return parameters;
}
