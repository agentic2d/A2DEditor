import type { NativeCascade, CascadeForm } from './native-cascade';
export type CascadeChannelOverride = Pick<CascadeForm, 'opacity' | 'multiplyColor' | 'screenColor' | 'reflectX' | 'reflectY'>;
export type CascadeGeometryOverride = Pick<CascadeForm, 'origin' | 'angleDegrees' | 'scale' | 'controlPoints'>;
export function resolveCascadeNode(node: NativeCascade['deformers'][number]) {
    if (!node.geometryOverrides && !node.channelOverrides)
        return node;
    return {
        ...node,
        grid: {
            ...node.grid,
            cells: node.grid.cells.map((cell) => ({
                ...cell,
                form: { ...cell.form, ...node.geometryOverrides, ...node.channelOverrides },
            })),
        },
    };
}
