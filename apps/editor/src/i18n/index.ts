import zhCN from './zh-cn.json' with { type: 'json' };
export type MessageKey = keyof typeof zhCN;
export const locale = 'zh-cn';
export function tr(key: MessageKey, values: Record<string, string | number> = {}): string {
    return zhCN[key].replace(/\{(\w+)\}/g, (match, name: string) => Object.hasOwn(values, name) ? String(values[name]) : match);
}
export const deformerLabels: Readonly<Record<string, string>> = {
    rotation: tr('Rotation'),
    'legacy-warp': tr('Warp'),
    'native-rotation': tr('Native rotation'),
    'native-warp': tr('Native warp'),
    'legacy-rotation': tr('Rotation'),
};
