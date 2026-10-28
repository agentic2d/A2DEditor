export function normalizeRuntimePixelUnits(model: {
    canvas: {
        width: number;
        height: number;
        pixelsPerUnit: number;
        originX: number;
        originY: number;
    };
    deformers: {
        id?: string;
        type?: string;
        parentId: string | null;
        blendShapes?: {
            reference: {
                origin?: number[];
                controlPoints?: number[];
                scale?: number;
            };
            forms: {
                origin?: number[];
                controlPoints?: number[];
                scale?: number;
            }[];
        }[];
        grid: {
            cells: {
                form: {
                    origin?: number[];
                    controlPoints?: number[];
                    scale?: number;
                };
            }[];
        };
    }[];
    drawables: {
        parentId: string | null;
        positions: number[];
        blendShapes?: {
            forms: {
                vertexOffsets?: number[];
            }[];
        }[];
        grid: {
            cells: {
                form: {
                    vertexOffsets: number[];
                };
            }[];
        };
    }[];
}, density: number): void {
    if (!Number.isFinite(density) || density <= 0)
        throw new RangeError('Invalid runtime pixel density');
    const ratio = density / model.canvas.pixelsPerUnit;
    if (ratio === 1)
        return;
    model.canvas.width *= ratio;
    model.canvas.height *= ratio;
    model.canvas.originX *= ratio;
    model.canvas.originY *= ratio;
    model.canvas.pixelsPerUnit = density;
    for (const node of model.deformers) {
        let ancestor = node.parentId;
        let rotationAncestor = false;
        while (ancestor !== null) {
            const parent = model.deformers.find((p) => p.id === ancestor);
            if (!parent)
                break;
            if (parent.type === 'rotation') {
                rotationAncestor = true;
                break;
            }
            ancestor = parent.parentId;
        }
        const blendForms = (node.blendShapes ?? []).flatMap((b) => [b.reference, ...b.forms]);
        for (const form of blendForms) {
            if (!rotationAncestor && form.scale !== undefined)
                form.scale *= ratio;
            if (node.parentId === null) {
                if (form.origin)
                    form.origin = form.origin.map((v) => v * ratio);
                if (form.controlPoints)
                    form.controlPoints = form.controlPoints.map((v) => v * ratio);
            }
        }
        if (!rotationAncestor)
            for (const cell of node.grid.cells)
                if (cell.form.scale !== undefined)
                    cell.form.scale *= ratio;
        if (node.parentId !== null)
            continue;
        for (const cell of node.grid.cells) {
            const form = cell.form;
            if (form.origin)
                form.origin = form.origin.map((v) => v * ratio);
            if (form.controlPoints)
                form.controlPoints = form.controlPoints.map((v) => v * ratio);
        }
    }
    for (const mesh of model.drawables) {
        if (mesh.parentId !== null)
            continue;
        mesh.positions = mesh.positions.map((v) => v * ratio);
        for (const b of mesh.blendShapes ?? [])
            for (const form of b.forms)
                if (form.vertexOffsets)
                    form.vertexOffsets = form.vertexOffsets.map((v) => v * ratio);
        for (const cell of mesh.grid.cells)
            cell.form.vertexOffsets = cell.form.vertexOffsets.map((v) => v * ratio);
    }
}
