import { useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorSession } from '../../../packages/edit/src/session';
import { capturePresentation, restorePresentation, } from '../../../packages/edit/src/recovery-presentation';
export function PresentationCheckpoint({ kernel, session, }: {
    kernel: EditorKernel;
    session: EditorSession | null;
}) {
    const [status, setStatus] = useState('');
    const key = () => `a2deditor:presentation:${kernel.inspect().projectId}`;
    return (<fieldset aria-label="预览检查点">
      <legend>预览检查点（本机浏览器）</legend>
      <p>恢复同一模型历史节点的参数、视图、时间和命名快照；不恢复播放、录制及手势。</p>
      <button disabled={!session} onClick={() => {
            try {
                localStorage.setItem(key(), JSON.stringify(capturePresentation(kernel, session!)));
                setStatus('预览检查点已保存');
            }
            catch (e) {
                setStatus(String(e));
            }
        }}>
        保存预览检查点
      </button>
      <button disabled={!session} onClick={() => {
            try {
                const raw = localStorage.getItem(key());
                if (!raw)
                    throw new Error('没有检查点');
                restorePresentation(kernel, session!, JSON.parse(raw));
                setStatus('预览检查点已恢复');
            }
            catch (e) {
                setStatus(String(e));
            }
        }}>
        恢复预览检查点
      </button>
      <output aria-label="预览检查点状态">{status}</output>
    </fieldset>);
}
