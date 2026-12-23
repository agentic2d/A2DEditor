import { useEffect, useRef } from 'react';
import type { TextureAsset } from '../../../packages/model/src/document';
import { tr } from './i18n';
export function MaterialImage({ source, lazy = false, }: {
    source?: () => TextureAsset;
    lazy?: boolean;
}) {
    const texture = source?.();
    const canvas = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const target = canvas.current;
        if (!target || !texture)
            return;
        const draw = () => {
            const ctx = target.getContext('2d');
            if (!ctx)
                return;
            const source = document.createElement('canvas');
            source.width = texture.width;
            source.height = texture.height;
            source
                .getContext('2d')
                ?.putImageData(new ImageData(new Uint8ClampedArray(texture.rgba), texture.width, texture.height), 0, 0);
            const scale = Math.min(256 / texture.width, 256 / texture.height);
            const w = texture.width * scale;
            const h = texture.height * scale;
            ctx.clearRect(0, 0, 256, 256);
            ctx.drawImage(source, (256 - w) / 2, (256 - h) / 2, w, h);
        };
        if (!lazy)
            return draw();
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry?.isIntersecting)
                return;
            observer.disconnect();
            draw();
        });
        observer.observe(target);
        return () => observer.disconnect();
    }, [texture, lazy]);
    if (texture)
        return (<canvas ref={canvas} width={256} height={256} aria-label={tr('Material thumbnail')} role="img"/>);
    return <span>{tr('No pixel preview')}</span>;
}
