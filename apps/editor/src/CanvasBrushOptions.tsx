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
export function CanvasBrushOptions({ value, onChange, inflate, }: {
    value: CanvasBrushSettings;
    inflate: boolean;
    onChange: (value: CanvasBrushSettings) => void;
}) {
    return (<div className="canvas-brush-options" role="group" aria-label={tr('Brush tool options')}>
      <InfoTip text={tr('Paint selected meshes in the main canvas at the current pose. Release to commit; Escape cancels. Shift smooths. Alt+right-drag adjusts radius/hardness; Shift+Alt+right-drag adjusts noncircle angle. These adjustment gestures can be changed in File > Settings. Ctrl preserves supported direct Warp children. Exact target keys required.')}/>
      {(['radius', 'strength'] as const).map((key) => (<label key={key}>
          {tr(key === 'radius' ? 'Brush radius' : 'Brush strength')}
          <input type="number" aria-label={tr(key === 'radius' ? 'Brush radius' : 'Brush strength')} min={key === 'radius' ? 0.001 : 0} max={key === 'strength' ? 1 : undefined} step="0.01" value={value[key]} onChange={(e) => onChange({ ...value, [key]: Number(e.target.value) })}/>
        </label>))}
      <label>
        {tr('Brush shape')}
        <select aria-label={tr('Brush shape')} value={value.shape} onChange={(e) => onChange({ ...value, shape: e.target.value })}>
          {['CIRCLE', 'LINE', 'RECTANGLE'].map((shape) => (<option key={shape} value={shape}>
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
          <label>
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
          {(['hardness', 'angleDegrees', 'aspect'] as const).map((key) => (<label key={key}>
              {tr(key === 'hardness'
                ? 'Brush hardness'
                : key === 'aspect'
                    ? 'Brush aspect'
                    : 'Brush angle')}
              <input type="number" step="0.1" value={value[key]} onChange={(e) => onChange({ ...value, [key]: Number(e.target.value) })}/>
            </label>))}
        </div>
      </details>
    </div>);
}
