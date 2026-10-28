import { tr } from './i18n';
import { useEffect, useRef, useState } from 'react';
import { bindBracket } from '../../../packages/eval/src/bracket';
import { createAxis } from '../../../packages/model/src/axis';
import { renderProbe } from '../../../packages/render-webgl/src/probe';
import { QuadLab } from './QuadLab';
const axis = createAxis([-1, 0, 1]);
export function SamplingTools() {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [value, setValue] = useState(0.5);
    const [status, setStatus] = useState(tr('Initializing'));
    const result = bindBracket(axis, value);
    useEffect(() => {
        try {
            const pixel = renderProbe(canvas.current!, (value + 1) / 2);
            setStatus(`WebGL2 ready · RGBA ${pixel.join(',')}`);
        }
        catch (error) {
            setStatus(String(error));
        }
    }, [value]);
    return (<section aria-label={tr('Sampling validation title')}>
      <h2>{tr('Sampling validation title')}</h2>
      <section>
        <label htmlFor="parameter">{tr('Parameters')}</label>
        <input id="parameter" type="range" min="-1" max="1" step="0.01" value={value} onChange={(e) => setValue(Number(e.target.value))}/>
        <output data-testid="value">{value.toFixed(2)}</output>
        <pre data-testid="bracket">{JSON.stringify(result)}</pre>
        <canvas ref={canvas} width="512" height="256" aria-label={tr('Validation canvas')}/>
        <p role="status" aria-label={tr('Render status')}>
          {status}
        </p>
        <button onClick={() => setValue(0)}>{tr('Reset parameter')}</button>
      </section>
      <QuadLab />
    </section>);
}
