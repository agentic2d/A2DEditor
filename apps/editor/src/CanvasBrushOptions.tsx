import { adjustGeometryBrush } from '../../../packages/edit/src/brush-adjust';
import { useState } from 'react';
import { brushTips } from './canvas-tools';
import { tr } from './i18n';
import { InfoTip } from './InfoTip';
export interface CanvasBrushSettings {
    radius: number;
    strength: number;
    hardness: number;
    angleDegrees: number;
    aspect: number;
    shape: string;
    falloff: string;
    connected: boolean;
    shrink: boolean;
}
export const defaultCanvasBrush: CanvasBrushSettings = {
    radius: 0.2,
    strength: 0.1,
    hardness: 0,
    angleDegrees: 0,
    aspect: 1,
    shape: 'CIRCLE',
    falloff: 'SMOOTH',
    connected: false,
    shrink: false,
};
export function stepBrush(value: CanvasBrushSettings, action: string, pixelsPerWorld: number) {
    const sign = action.endsWith('Up') ? 1 : -1;
    switch (action) {
        case 'canvas.tipRadiusUp':
        case 'canvas.tipRadiusDown':
            return {
                ...value,
                radius: adjustGeometryBrush(value, 'radius', sign * 12, 0, pixelsPerWorld).radius,
            };
        case 'canvas.tipHardnessUp':
        case 'canvas.tipHardnessDown':
            return { ...value, hardness: Math.max(0, Math.min(0.95, value.hardness + sign * 0.05)) };
        case 'canvas.tipAngleUp':
        case 'canvas.tipAngleDown':
            if (value.shape !== 'CIRCLE')
                return { ...value, angleDegrees: (value.angleDegrees + sign * 15 + 360) % 360 };
    }
}
export function CanvasBrushOptions({ value, onChange, inflate, keys, snap, onSnap, poseHint, }: {
    snap: boolean;
    onSnap: (value: boolean) => void;
    poseHint: string;
    value: CanvasBrushSettings;
    inflate: boolean;
    keys: string;
    onChange: (value: CanvasBrushSettings) => void;
}) {
    const [input, setInput] = useState<{
        key: string;
        text: string;
    } | null>(null);
    function adjustment(key: 'radius' | 'strength' | 'hardness' | 'angleDegrees' | 'aspect', label: string, min: number, max: number, step: number) {
        const change = (v: number) => onChange({ ...value, [key]: v });
        return (<div className="brush-adjustment">
        <span>{label}</span>
        <input type="range" aria-label={tr('Brush slider', { name: label.replace('笔刷', '') })} min={min} max={max} step={step} value={value[key]} onChange={(e) => change(e.target.valueAsNumber)}/>
        <input aria-label={label} type="number" min={min} max={key === 'radius' ? undefined : max} step="any" value={input?.key === key ? input.text : Number(value[key].toFixed(6))} onBlur={() => setInput(null)} onChange={(e) => {
                setInput({ key, text: e.target.value });
                const next = e.target.valueAsNumber;
                if (Number.isFinite(next) && next >= min && (key === 'radius' || next <= max))
                    change(next);
            }}/>
      </div>);
    }
    return (<div className="canvas-brush-options" role="group" aria-label={tr('Brush tool options')}>
      <div className="brush-option-heading">
        <strong>{tr('Brush tool options')}</strong>
        <InfoTip text={tr('Paint selected meshes in the main canvas at the current pose. Release to commit; Escape cancels. Shift smooths. Alt+right-drag adjusts radius/hardness; Shift+Alt+right-drag adjusts noncircle angle. These adjustment gestures can be changed in File > Settings. Ctrl preserves supported direct Warp children. Exact target keys required.') +
            ' ' +
            keys}/>
        <button type="button" onClick={() => {
            onChange(defaultCanvasBrush);
            onSnap(true);
        }}>
          {tr('Reset deformation brush')}
        </button>
      </div>
      <label>
        <input type="checkbox" checked={snap} onChange={(e) => onSnap(e.target.checked)}/>
        {tr('Snap brush to nearest key')}
      </label>
      {poseHint && <span className="brush-pose-hint">{poseHint}</span>}
      {adjustment('radius', tr('Brush radius'), 0.001, Math.max(2, value.radius), 0.001)}
      {adjustment('strength', tr('Brush strength'), 0, 1, 0.01)}
      {adjustment('hardness', tr('Brush hardness'), 0, 0.95, 0.01)}
      <label className="tool-row">
        {tr('Brush shape')}
        <select aria-label={tr('Brush shape')} value={value.shape} onChange={(e) => onChange({ ...value, shape: e.target.value })}>
          {brushTips.map((shape) => (<option key={shape} value={shape}>
              {tr(shape === 'CIRCLE' ? 'Circle tip' : shape === 'LINE' ? 'Line tip' : 'Rectangle tip')}
            </option>))}
        </select>
      </label>
      <label>
        <input type="checkbox" checked={value.connected} onChange={(e) => onChange({ ...value, connected: e.target.checked })}/>
        {tr('Connected brush only')}
      </label>
      <label hidden={!inflate}>
        <input type="checkbox" checked={value.shrink} onChange={(e) => onChange({ ...value, shrink: e.target.checked })}/>
        {tr('Shrink brush')}
      </label>
      <details>
        <summary>{tr('Brush advanced options')}</summary>
        <div className="brush-controls">
          <label className="tool-row">
            {tr('Brush falloff')}
            <select aria-label={tr('Brush falloff')} value={value.falloff} onChange={(e) => onChange({ ...value, falloff: e.target.value })}>
              {[
            'SMOOTH',
            'SPHERE',
            'ROOT',
            'INVERSE_SQUARE',
            'SHARP',
            'LINEAR',
            'CONSTANT',
            'RANDOM',
        ].map((falloff) => (<option key={falloff} value={falloff}>
                  {tr(({
                SMOOTH: 'Smooth falloff',
                SPHERE: 'Sphere falloff',
                ROOT: 'Root falloff',
                INVERSE_SQUARE: 'Inverse square falloff',
                SHARP: 'Sharp falloff',
                LINEAR: 'Linear falloff',
                CONSTANT: 'Constant falloff',
                RANDOM: 'Random falloff',
            } as const)[falloff as 'SMOOTH'])}
                </option>))}
            </select>
          </label>
          {value.shape !== 'CIRCLE' && (<>
              {adjustment('angleDegrees', tr('Brush angle'), -360, 360, 1)}
              {adjustment('aspect', tr('Brush aspect'), 0.05, 20, 0.05)}
            </>)}
        </div>
      </details>
    </div>);
}
