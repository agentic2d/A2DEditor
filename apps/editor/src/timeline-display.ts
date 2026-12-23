import { useLayoutEffect, useState } from 'react';
import type { MotionKey } from '../../../packages/model/src/motion';
export function useTimelineWidth(trackWidth?: number) {
    const [width, setWidth] = useState(600);
    const [node, measure] = useState<SVGSVGElement | null>(null);
    useLayoutEffect(() => {
        if (!node)
            return;
        const resize = () => {
            const next = node.getBoundingClientRect().width;
            if (next > 0)
                setWidth(next);
        };
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(node);
        return () => observer.disconnect();
    }, [node, trackWidth]);
    return { width, measure };
}
export const interpolationLabels = {
    linear: '线性',
    bezier: '贝塞尔',
    stepped: '阶梯',
    'inverse-stepped': '反向阶梯',
} satisfies Record<MotionKey['interpolation'], string>;
export function keyGlyph(mode: MotionKey['interpolation'], x: number, y: number, selected: boolean) {
    const color = selected ? '#ffb454' : '#80baff';
    const shapes = {
        linear: 'M0 -6L6 0 0 6 -6 0Z',
        bezier: 'M-5.4 0a5.4 5.4 0 1 0 10.8 0a5.4 5.4 0 1 0 -10.8 0',
        stepped: 'M-4.5 -4.5h9v9h-9Z',
        'inverse-stepped': 'M-4.5 -4.5h9v9h-9Z',
    };
    return {
        className: 'animation-key',
        transform: `translate(${x} ${y})`,
        d: shapes[mode],
        fill: mode === 'inverse-stepped' ? 'none' : color,
        stroke: mode === 'inverse-stepped' ? color : '#172331',
        strokeWidth: mode === 'inverse-stepped' ? 1.5 : 1,
    };
}
