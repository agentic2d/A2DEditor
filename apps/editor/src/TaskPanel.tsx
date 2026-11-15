import { useEffect, useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import { captureTasks, subscribeTasks, putTask, deleteTask, } from '../../../packages/edit/src/task-checkpoints';
export function TaskPanel({ kernel }: {
    kernel: EditorKernel;
}) {
    const [tasks, setTasks] = useState(() => captureTasks(kernel)), [objective, setObjective] = useState(''), [error, setError] = useState('');
    useEffect(() => {
        setTasks(captureTasks(kernel));
        return subscribeTasks(kernel, () => setTasks(captureTasks(kernel)));
    }, [kernel]);
    const run = (action: () => void) => {
        try {
            action();
            setError('');
        }
        catch (e) {
            setError(String(e));
        }
    };
    return (<fieldset aria-label="制作任务">
      <legend>制作任务（计划记录）</legend>
      <p>仅记录目标与状态；不会自动执行或取消后台操作。检查点恢复执行中记录为暂停。</p>
      <input aria-label="新任务目标" value={objective} onChange={(e) => setObjective(e.target.value)}/>
      <button disabled={!objective.trim()} onClick={() => run(() => {
            putTask(kernel, {
                id: crypto.randomUUID(),
                objective,
                plan: [],
                status: 'PLANNING',
                currentStep: null,
                progress: 0,
                inputHistoryHeadNodeId: kernel.inspect().head,
            });
            setObjective('');
        })}>
        添加制作任务
      </button>
      <ul>
        {tasks.map((task) => (<li key={task.id}>
            <span>{task.objective}</span>
            <output aria-label={`${task.objective} 状态`}>{task.status}</output>
            <button onClick={() => run(() => {
                putTask(kernel, { ...task, status: 'DONE', progress: 1 });
            })}>
              标记完成 {task.objective}
            </button>
            <button onClick={() => run(() => {
                putTask(kernel, { ...task, status: 'PAUSED' });
            })}>
              暂停记录 {task.objective}
            </button>
            <button onClick={() => run(() => deleteTask(kernel, task.id))}>
              删除任务 {task.objective}
            </button>
          </li>))}
      </ul>
      {error && <p role="alert">{error}</p>}
    </fieldset>);
}
