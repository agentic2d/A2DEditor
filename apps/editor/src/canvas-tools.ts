import type { MessageKey } from './i18n';
import type { useSession } from './useSession';
export interface CanvasToolOption {
    value: string;
    label: MessageKey;
}
export interface CanvasToolGroup {
    label: MessageKey;
    tools: readonly CanvasToolOption[];
}
export const canvasToolGroups: readonly CanvasToolGroup[] = [
    {
        label: 'Selection and deformers',
        tools: [
            { value: 'select', label: 'Mesh selection / vertices' },
            { value: 'lasso-select', label: 'Object lasso selection' },
            { value: 'native-edit', label: 'Native deformer control points' },
        ],
    },
    {
        label: 'Mesh topology tools',
        tools: [
            { value: 'topology-vertex', label: 'Topology vertices' },
            { value: 'topology-edge', label: 'Topology edges' },
            { value: 'topology-face', label: 'Topology faces' },
        ],
    },
    {
        label: 'Deformation brushes',
        tools: [
            { value: 'brush-pull', label: 'Pull brush' },
            { value: 'brush-smooth', label: 'Smooth brush' },
            { value: 'brush-inflate', label: 'Inflate brush' },
        ],
    },
    {
        label: 'Skeleton and skinning',
        tools: [
            { value: 'bone-edit', label: 'Bone edit' },
            { value: 'bone-new', label: 'New bone' },
            { value: 'bone-extrude', label: 'Extrude bone' },
            { value: 'bone-bind', label: 'Batch bind bones' },
            { value: 'bone-auto', label: 'Bone auto' },
            { value: 'bone-fk', label: 'Bone FK' },
            { value: 'bone-ik', label: 'Bone IK subtool' },
            { value: 'skin-brush', label: 'Skin weight brush' },
            { value: 'skeleton-ik', label: 'Bone chain IK' },
            { value: 'skeleton-target', label: 'Fixed IK target drag' },
        ],
    },
];
export const canvasShortcutTools: Readonly<Record<string, string>> = {
    'canvas.select': 'select',
    'canvas.lasso': 'lasso-select',
    'canvas.boneEdit': 'bone-edit',
    'canvas.bonePose': 'bone-fk',
    'canvas.brush': 'skin-brush',
};
const toolPanelPrefixes = ['brush-', 'bone-'] as const;
export function revealsToolPanel(tool: string): boolean {
    return toolPanelPrefixes.some((prefix) => tool.startsWith(prefix));
}
export const canvasToolSelectorId = 'editor-canvas-tool';
export function selectCanvasTool(interaction: ReturnType<typeof useSession>, tool: string): void {
    const { session } = interaction;
    if (!session)
        return;
    session.update(session.inspect().revision, { tool, vertex: null, topology: null });
    if (revealsToolPanel(tool))
        window.dispatchEvent(new Event('editor-reveal-current-tool'));
}
export function exitCanvasTool(interaction: ReturnType<typeof useSession>): void {
    selectCanvasTool(interaction, 'select');
    window.dispatchEvent(new CustomEvent('editor-open-panel', { detail: 'editor' }));
    requestAnimationFrame(focusCanvasToolSelector);
}
export function focusCanvasToolSelector(): void {
    document.getElementById(canvasToolSelectorId)?.focus();
}
