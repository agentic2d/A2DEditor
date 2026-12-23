import { timelineDefaults, type TimelineAction } from './timeline-keymap';
export type ShortcutScope = 'APP' | 'CANVAS' | 'TIMELINE';
export interface ShortcutDefinition {
    id: string;
    label: string;
    scope: ShortcutScope;
    bindings: string[];
}
export const shortcutDefinitions: ShortcutDefinition[] = [
    {
        id: 'canvas.panDrag',
        label: '画布平移拖动',
        scope: 'CANVAS',
        bindings: ['DragMouse2', 'DragMouse3'],
    },
    { id: 'canvas.panHold', label: '按住并用左键平移画布', scope: 'CANVAS', bindings: ['Space'] },
    { id: 'canvas.zoomIn', label: '画布放大', scope: 'CANVAS', bindings: ['WheelUp'] },
    { id: 'canvas.zoomOut', label: '画布缩小', scope: 'CANVAS', bindings: ['WheelDown'] },
    { id: 'canvas.moveDrag', label: '画布移动拖动', scope: 'CANVAS', bindings: ['DragMouse1'] },
    {
        id: 'canvas.brushAdjustDrag',
        label: '笔刷大小 / 硬度调整拖动',
        scope: 'CANVAS',
        bindings: ['Alt+DragMouse3'],
    },
    {
        id: 'canvas.brushAngleDrag',
        label: '笔刷角度调整拖动',
        scope: 'CANVAS',
        bindings: ['Shift+Alt+DragMouse3'],
    },
    { id: 'settings', label: '打开快捷键设置', scope: 'APP', bindings: ['Ctrl+Comma'] },
    { id: 'canvas.resetView', label: '重置画布视图', scope: 'CANVAS', bindings: ['Home'] },
    { id: 'canvas.frameView', label: 'Frame canvas selection', scope: 'CANVAS', bindings: ['F'] },
    { id: 'canvas.selectAll', label: '选择全部对象', scope: 'CANVAS', bindings: ['Ctrl+A'] },
    { id: 'canvas.clearSelection', label: '清空对象选择', scope: 'CANVAS', bindings: ['Alt+A'] },
    { id: 'canvas.select', label: '选择工具', scope: 'CANVAS', bindings: ['V'] },
    { id: 'canvas.lasso', label: '套索工具', scope: 'CANVAS', bindings: ['L'] },
    { id: 'canvas.boneEdit', label: '骨骼编辑', scope: 'CANVAS', bindings: ['Alt+W'] },
    { id: 'canvas.bonePose', label: '骨骼姿态', scope: 'CANVAS', bindings: ['Shift+W'] },
    { id: 'canvas.tipRadiusDown', label: '减小笔刷半径', scope: 'CANVAS', bindings: ['['] },
    { id: 'canvas.tipRadiusUp', label: '增大笔刷半径', scope: 'CANVAS', bindings: [']'] },
    { id: 'canvas.tipHardnessDown', label: '降低笔刷硬度', scope: 'CANVAS', bindings: ['Shift+['] },
    { id: 'canvas.tipHardnessUp', label: '提高笔刷硬度', scope: 'CANVAS', bindings: ['Shift+]'] },
    { id: 'canvas.tipAngleDown', label: '减小笔尖角度', scope: 'CANVAS', bindings: ['Alt+['] },
    { id: 'canvas.tipAngleUp', label: '增大笔尖角度', scope: 'CANVAS', bindings: ['Alt+]'] },
    { id: 'canvas.brush', label: '蒙皮笔刷', scope: 'CANVAS', bindings: ['B'] },
    {
        id: 'timeline.zoom',
        label: '时间轴滚轮缩放',
        scope: 'TIMELINE',
        bindings: ['Ctrl+WheelUp', 'Ctrl+WheelDown'],
    },
    {
        id: 'timeline.valueZoom',
        label: '值轴滚轮缩放',
        scope: 'TIMELINE',
        bindings: ['Ctrl+Alt+WheelUp', 'Ctrl+Alt+WheelDown'],
    },
    {
        id: 'timeline.pan',
        label: '时间轴滚轮平移',
        scope: 'TIMELINE',
        bindings: ['Shift+WheelUp', 'Shift+WheelDown', 'WheelLeft', 'WheelRight'],
    },
    {
        id: 'timeline.valuePan',
        label: '值轴滚轮平移',
        scope: 'TIMELINE',
        bindings: ['WheelUp', 'WheelDown'],
    },
    { id: 'undo', label: '撤销', scope: 'APP', bindings: ['Ctrl+Z'] },
    { id: 'redo', label: '重做', scope: 'APP', bindings: ['Ctrl+Shift+Z'] },
    ...Object.entries(timelineDefaults).map(([id, binding]) => ({
        id: `timeline.${id}`,
        label: `时间轴 ${id}`,
        scope: 'TIMELINE' as const,
        bindings: id === 'delete' ? [binding, 'Backspace'] : id === 'autoKey' ? [binding, 'Alt+K'] : [binding],
    })),
];
export type ShortcutMap = Record<string, string[]>;
export const defaultShortcuts = (): ShortcutMap => Object.fromEntries(shortcutDefinitions.map((d) => [d.id, [...d.bindings]]));
export function normalizeBinding(binding: string): string {
    const parts = binding.split('+'), key = parts.pop()!;
    if (!/^(?:[A-Z0-9]|ArrowLeft|ArrowRight|\[|\]|Home|End|Space|Escape|Delete|Backspace|F(?:[1-9]|1[0-2])|Comma|DragMouse[1-5]|Mouse[1-5]|WheelUp|WheelDown|WheelLeft|WheelRight)$/.test(key) ||
        parts.some((p) => !['Ctrl', 'Shift', 'Alt'].includes(p)) ||
        new Set(parts).size !== parts.length)
        throw new RangeError('无效快捷键');
    return [...['Ctrl', 'Shift', 'Alt'].filter((p) => parts.includes(p)), key].join('+');
}
export function validateShortcuts(input: unknown): ShortcutMap {
    if (!input || typeof input !== 'object' || Array.isArray(input))
        throw new RangeError('无效快捷键配置');
    const result = defaultShortcuts();
    for (const [id, bindings] of Object.entries(input)) {
        if (!shortcutDefinitions.some((d) => d.id === id) ||
            !Array.isArray(bindings) ||
            bindings.length > 8 ||
            bindings.some((b) => typeof b !== 'string'))
            throw new RangeError('未知操作或绑定');
        result[id] = bindings.map(normalizeBinding);
        if (id.endsWith('Drag') && result[id]!.some((b) => !b.includes('DragMouse')))
            throw new RangeError('拖动必须绑定鼠标按钮');
        if (!id.endsWith('Drag') && result[id]!.some((b) => b.includes('DragMouse')))
            throw new RangeError('该操作不是拖动');
        const pointerOnly = [
            'canvas.zoomIn',
            'canvas.zoomOut',
            'timeline.zoom',
            'timeline.valueZoom',
            'timeline.pan',
            'timeline.valuePan',
        ].includes(id);
        if (result[id]!.some((b) => b.includes('Mouse')) &&
            (!id.startsWith('canvas.') || id === 'canvas.panHold' || id.startsWith('canvas.tip')))
            throw new RangeError('该操作不支持鼠标按钮');
        if (result[id]!.some((b) => (pointerOnly ? !b.includes('Wheel') : b.includes('Wheel'))))
            throw new RangeError('输入类型不适合该操作');
        if (new Set(result[id]).size !== bindings.length)
            throw new RangeError('重复绑定');
    }
    for (let i = 0; i < shortcutDefinitions.length; i++)
        for (let j = i + 1; j < shortcutDefinitions.length; j++) {
            const a = shortcutDefinitions[i]!, b = shortcutDefinitions[j]!;
            if ((a.scope === b.scope || a.scope === 'APP' || b.scope === 'APP') &&
                result[a.id]!.some((v) => result[b.id]!.includes(v)))
                throw new RangeError(`快捷键冲突：${a.label} / ${b.label}`);
        }
    return result;
}
export function shortcutBinding(event: {
    key: string;
    code?: string;
    ctrlKey: boolean;
    metaKey: boolean;
    shiftKey: boolean;
    altKey: boolean;
}): string | undefined {
    if (['Control', 'Meta', 'Alt', 'Shift'].includes(event.key))
        return;
    const key = event.key === '{'
        ? '['
        : event.key === '}'
            ? ']'
            : event.key === ','
                ? 'Comma'
                : event.code === 'Space'
                    ? 'Space'
                    : event.key.length === 1
                        ? event.key.toUpperCase()
                        : event.key;
    try {
        return normalizeBinding(`${event.ctrlKey || event.metaKey ? 'Ctrl+' : ''}${event.shiftKey ? 'Shift+' : ''}${event.altKey ? 'Alt+' : ''}${key}`);
    }
    catch {
        return;
    }
}
export function resolveShortcut(map: ShortcutMap, scope: ShortcutScope, binding: string): string | undefined {
    return shortcutDefinitions.find((d) => (d.scope === scope || d.scope === 'APP') && map[d.id]?.includes(binding))?.id;
}
export function resolveTimelineShortcut(map: ShortcutMap, event: Parameters<typeof shortcutBinding>[0]): TimelineAction | undefined {
    const binding = shortcutBinding(event);
    const id = binding && resolveShortcut(map, 'TIMELINE', binding);
    return id?.startsWith('timeline.') ? (id.slice(9) as TimelineAction) : undefined;
}
export type ShortcutPreset = 'PHOTOSHOP' | 'BLENDER' | 'CUBISM';
export function presetShortcuts(preset: ShortcutPreset): ShortcutMap {
    if (!['PHOTOSHOP', 'BLENDER', 'CUBISM'].includes(preset))
        throw new RangeError('未知预设');
    const map = defaultShortcuts();
    if (preset === 'BLENDER') {
        map['canvas.select'] = ['G', 'E'];
        map['canvas.lasso'] = ['C'];
        map['canvas.brush'] = ['V'];
        map['canvas.bonePose'] = ['Shift+A'];
        map['timeline.pose'] = ['I', 'K'];
    }
    if (preset === 'CUBISM')
        map['canvas.select'] = ['A', 'V'];
    return validateShortcuts(map);
}
export function pointerBinding(event: {
    ctrlKey: boolean;
    metaKey: boolean;
    shiftKey: boolean;
    altKey: boolean;
}, input: string): string {
    return normalizeBinding(`${event.ctrlKey || event.metaKey ? 'Ctrl+' : ''}${event.shiftKey ? 'Shift+' : ''}${event.altKey ? 'Alt+' : ''}${input}`);
}
