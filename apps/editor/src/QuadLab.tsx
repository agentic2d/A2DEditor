import { tr } from './i18n';
import { useEffect, useRef, useState } from 'react';
import { createQuadFixture } from '../../../packages/model/src/quad';
import { gridCorners, samplePositions } from '../../../packages/eval/src/grid';
import { MeshRenderer } from '../../../packages/render-webgl/src/mesh';
const fixture = createQuadFixture();
export function QuadLab() {
    const canvas = useRef<HTMLCanvasElement>(null), renderer = useRef<MeshRenderer | null>(null);
    const [x, setX] = useState(0), [y, setY] = useState(0), [generation, setGeneration] = useState(0), [status, setStatus] = useState(tr('Initializing'));
    const positions = samplePositions(fixture.grid, fixture.forms, { x, y })!;
    useEffect(() => {
        const element = canvas.current!;
        const create = () => {
            renderer.current = new MeshRenderer(element);
            setGeneration((n) => n + 1);
        };
        const lost = (event: Event) => {
            event.preventDefault();
            renderer.current?.dispose();
            renderer.current = null;
            setStatus('context lost');
        };
        const restored = () => {
            try {
                create();
            }
            catch (e) {
                setStatus(String(e));
            }
        };
        try {
            create();
        }
        catch (e) {
            setStatus(String(e));
        }
        element.addEventListener('webglcontextlost', lost);
        element.addEventListener('webglcontextrestored', restored);
        return () => {
            element.removeEventListener('webglcontextlost', lost);
            element.removeEventListener('webglcontextrestored', restored);
            renderer.current?.dispose();
            renderer.current = null;
        };
    }, []);
    useEffect(() => {
        if (!renderer.current)
            return;
        try {
            renderer.current.draw(samplePositions(fixture.grid, fixture.forms, { x, y })!, fixture.indices);
            setStatus('mesh ready');
        }
        catch (e) {
            setStatus(String(e));
        }
    }, [x, y, generation]);
    return (<section>
      <h2>{tr('Keyform grid')}</h2>
      <p>{tr('Grid help')}</p>
      <p>
        <label htmlFor="quad-x">{tr('Horizontal parameter')}</label>
        <input id="quad-x" type="range" min="-1" max="1" step="0.01" value={x} onChange={(e) => setX(Number(e.target.value))}/>
      </p>
      <p>
        <label htmlFor="quad-y">{tr('Vertical parameter')}</label>
        <input id="quad-y" type="range" min="-1" max="1" step="0.01" value={y} onChange={(e) => setY(Number(e.target.value))}/>
      </p>
      <canvas ref={canvas} width={512} height={512} aria-label={tr('Keyform canvas')}/>
      <p role="status" aria-label={tr('Grid status')}>
        {status}
      </p>
      <pre data-testid="corners">{JSON.stringify(gridCorners(fixture.grid, { x, y }))}</pre>
      <pre data-testid="vertices">{JSON.stringify(Array.from(positions))}</pre>
      <button onClick={() => {
            setX(0);
            setY(0);
        }}>
        {tr('Reset grid')}
      </button>
    </section>);
}
