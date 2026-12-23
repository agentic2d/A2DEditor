import { interpolationLabels } from './timeline-display';
import { useState, type ReactNode } from 'react';
import type { MotionKey } from '../../../packages/model/src/motion';
import { tr } from './i18n';
export function TimelineKeyInspector({ name, frame, actions, duration, onApply, }: {
    name: string;
    frame: MotionKey;
    actions: ReactNode;
    duration: number;
    onApply: (frame: MotionKey) => void;
}) {
    const [time, setTime] = useState(String(frame.time));
    const [value, setValue] = useState(String(frame.value));
    const [interpolation, setInterpolation] = useState(frame.interpolation);
    return (<form className="animation-key-inspector" aria-label={tr('Timeline key inspector')} onSubmit={(event) => {
            event.preventDefault();
            onApply({ ...frame, time: Number(time), value: Number(value), interpolation });
        }}>
      <strong title={name}>{name}</strong>
      <label>
        {tr('Selected key time')}
        <input required type="number" min={0} max={duration} step="any" value={time} onChange={(e) => setTime(e.target.value)}/>
      </label>
      <label>
        {tr('Selected key value')}
        <input required type="number" step="any" value={value} onChange={(e) => setValue(e.target.value)}/>
      </label>
      <label>
        {tr('Selected key interpolation')}
        <select value={interpolation} onChange={(e) => setInterpolation(e.target.value as MotionKey['interpolation'])}>
          {(['linear', 'stepped', 'inverse-stepped', 'bezier'] as const).map((mode) => (<option key={mode} value={mode}>
              {interpolationLabels[mode]}
            </option>))}
        </select>
      </label>
      <button type="submit" disabled={Number(time) === frame.time &&
            Number(value) === frame.value &&
            interpolation === frame.interpolation}>
        {tr('Apply key changes')}
      </button>
      {actions}
    </form>);
}
