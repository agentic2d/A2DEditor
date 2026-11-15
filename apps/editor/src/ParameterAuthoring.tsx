import { useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
export function ParameterAuthoring({ kernel }: {
    kernel: EditorKernel;
}) {
    const [id, setId] = useState(''), [min, setMin] = useState(-1), [max, setMax] = useState(1), [value, setValue] = useState(0), [error, setError] = useState('');
    return (<fieldset aria-label="创建驱动参数">
      <legend>创建驱动参数</legend>
      <input aria-label="新驱动参数 ID" value={id} onChange={(e) => setId(e.target.value)}/>
      <input aria-label="新驱动参数最小值" type="number" step="any" value={min} onChange={(e) => setMin(Number(e.target.value))}/>
      <input aria-label="新驱动参数最大值" type="number" step="any" value={max} onChange={(e) => setMax(Number(e.target.value))}/>
      <input aria-label="新驱动参数默认值" type="number" step="any" value={value} onChange={(e) => setValue(Number(e.target.value))}/>
      <button disabled={!id.trim()} onClick={() => {
            try {
                const snapshot = kernel.inspect();
                if (snapshot.document.parameters.some((p) => p.id === id))
                    throw new Error('参数 ID 已存在');
                kernel.execute(snapshot.revision, [
                    { type: 'parameter.put', parameter: { id, min, max, defaultValue: value } },
                ]);
                setId('');
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        }}>
        创建驱动参数
      </button>
      {error && <p role="alert">{error}</p>}
    </fieldset>);
}
