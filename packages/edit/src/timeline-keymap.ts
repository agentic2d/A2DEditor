export const timelineDefaults = {
    selectAll: 'Ctrl+A',
    copy: 'Ctrl+C',
    paste: 'Ctrl+V',
    delete: 'Delete',
    pose: 'K',
    autoKey: 'Shift+K',
    fit: 'F',
    start: 'Home',
    end: 'End',
    previous: 'ArrowLeft',
    next: 'ArrowRight',
    play: 'Space',
    cancel: 'Escape',
} as const;
export type TimelineAction = keyof typeof timelineDefaults;
export type TimelineKeymap = Record<TimelineAction, string>;
export function validateTimelineKeymap(input: unknown): TimelineKeymap {
    if (!input || typeof input !== 'object' || Array.isArray(input))
        throw new RangeError('Invalid keymap');
    const result = { ...timelineDefaults } as TimelineKeymap;
    for (const [action, binding] of Object.entries(input)) {
        if (!(action in timelineDefaults) ||
            typeof binding !== 'string' ||
            !/^(?:(?:Ctrl|Shift|Alt)\+)*(?:[A-Z]|ArrowLeft|ArrowRight|Home|End|Space|Escape|Delete|Backspace)$/.test(binding))
            throw new RangeError('Invalid timeline binding');
        const modifiers = binding.split('+').slice(0, -1);
        if (new Set(modifiers).size !== modifiers.length)
            throw new RangeError('Repeated modifier');
        result[action as TimelineAction] = binding;
    }
    if (new Set(Object.values(result)).size !== Object.keys(result).length)
        throw new RangeError('Conflicting timeline bindings');
    return result;
}
export function timelineAction(event: {
    key: string;
    code?: string;
    ctrlKey: boolean;
    metaKey: boolean;
    shiftKey: boolean;
    altKey: boolean;
}, keymap: TimelineKeymap): TimelineAction | undefined {
    const key = event.code === 'Space' ? 'Space' : event.key.length === 1 ? event.key.toUpperCase() : event.key;
    const binding = `${event.ctrlKey || event.metaKey ? 'Ctrl+' : ''}${event.shiftKey ? 'Shift+' : ''}${event.altKey ? 'Alt+' : ''}${key}`;
    return ((Object.keys(keymap) as TimelineAction[]).find((action) => keymap[action] === binding) ??
        (binding === 'Backspace' && keymap.delete === 'Delete'
            ? 'delete'
            : binding === 'Alt+K' && keymap.autoKey === 'Shift+K'
                ? 'autoKey'
                : undefined));
}
