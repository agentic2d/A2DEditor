import type { EditorDocument } from './document';
export function usedParameterIds(doc: EditorDocument): ReadonlySet<string> {
    const ids = new Set<string>();
    const add = (id: string | null | undefined) => {
        if (id)
            ids.add(id);
    };
    const axes = (grid: {
        axes: readonly {
            parameterId: string;
        }[];
    }) => grid.axes.forEach((axis) => add(axis.parameterId));
    doc.rotations.forEach((node) => add(node.angleParameterId));
    doc.meshes.forEach((mesh) => axes(mesh.grid));
    const a = doc.authoring;
    a?.bones.forEach((bone) => add(bone.parameterId));
    a?.warps?.forEach(axes);
    a?.swings?.forEach((swing) => {
        add(swing.parameterId);
        swing.swingNative?.parameterIds.forEach(add);
    });
    a?.modelPresets?.forEach((preset) => Object.keys(preset.parameters).forEach(add));
    a?.motions?.forEach((motion) => motion.curves.forEach((curve) => add(curve.parameterId)));
    a?.parameterSprings?.forEach((spring) => {
        add(spring.input);
        add(spring.output);
    });
    a?.nativeCascade?.deformers.forEach((node) => axes(node.grid));
    a?.nativeCascade?.deformers.forEach((node) => {
        node.blendShapes?.forEach((shape) => {
            add(shape.parameterId);
            shape.limits?.forEach((limit) => add(limit.parameterId));
        });
    });
    a?.appearanceForms?.forEach((form) => axes(form));
    a?.partForms?.forEach((form) => axes(form));
    a?.objectBlendShapes?.forEach((shape) => {
        add(shape.binding.parameterId);
        shape.binding.limits?.forEach((limit) => add(limit.parameterId));
    });
    a?.hairPhysics?.forEach((rule) => {
        add(rule.output);
        rule.inputs.forEach((input) => add(input.parameterId));
    });
    add(doc.p1Effects?.physics?.input);
    add(doc.p1Effects?.physics?.output);
    return ids;
}
