import type { EditorDocument } from '../../../packages/model/src/document';
import { workflowStatus } from '../../../packages/edit/src/workflow-status';
export function WorkflowGuide({ document }: {
    document: EditorDocument;
}) {
    const report = workflowStatus(document);
    return (<details aria-label="模型制作指引">
      <summary>
        制作下一步：{report.stages.find((s) => s.id === report.next)?.label ?? '导出与重载验收'}
      </summary>
      <ol>
        {report.stages.map((stage) => (<li key={stage.id}>
            <a href={stage.route}>{stage.label}</a>：{stage.ready ? '已有数据' : '待处理'} —{' '}
            {stage.detail}
          </li>))}
      </ol>
      <p>{report.disclaimer}</p>
    </details>);
}
