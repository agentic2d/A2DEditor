import { QualityFindingDetails } from './QualityFindingDetails';
import { scanQualityBackground } from '../../../packages/edit/src/quality-scan-client';
import { useEffect, useRef, useState } from 'react';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { EditorSession } from '../../../packages/edit/src/session';
import { scanQuality } from '../../../packages/edit/src/quality-scan';
export function QualityScanPanel({ document: doc, session, }: {
    document: EditorDocument;
    session: EditorSession | null;
}) {
    const [report, setReport] = useState<ReturnType<typeof scanQuality> | null>(null), [error, setError] = useState('');
    const active = useRef<AbortController | null>(null);
    const [progress, setProgress] = useState<number | null>(null);
    const [status, setStatus] = useState('');
    const start = async (mode: 'axes' | 'pairs') => {
        active.current?.abort();
        const controller = new AbortController();
        active.current = controller;
        setProgress(0);
        setReport(null);
        setError('');
        setStatus('扫描中');
        try {
            const result = await scanQualityBackground(doc, mode, {
                signal: controller.signal,
                progress: (value) => {
                    if (active.current === controller)
                        setProgress(value);
                },
            });
            if (active.current === controller && !controller.signal.aborted) {
                setReport(result);
                setStatus('已完成');
            }
        }
        catch (e) {
            if (active.current === controller) {
                if (controller.signal.aborted)
                    setStatus('已取消');
                else {
                    setError(String(e));
                    setStatus('失败');
                }
            }
        }
        finally {
            if (active.current === controller) {
                active.current = null;
                setProgress(null);
            }
        }
    };
    useEffect(() => {
        setReport(null);
        setError('');
        setStatus('');
        setProgress(null);
        return () => {
            active.current?.abort();
            active.current = null;
        };
    }, [doc]);
    return (<fieldset aria-label="参数姿态质量扫描">
      <legend>参数姿态质量扫描</legend>
      <p>单轴极值最多 33 姿态，双参数极值组合最多 129 姿态；不是全部多轴组合或审美验收。</p>
      <button disabled={progress !== null} onClick={() => void start('axes')}>
        扫描参数极值
      </button>
      <button disabled={progress !== null} onClick={() => void start('pairs')}>
        扫描双参数组合
      </button>
      <button disabled={progress === null} onClick={() => active.current?.abort()}>
        取消质量扫描
      </button>
      {progress !== null && <progress aria-label="质量扫描进度" max={1} value={progress}/>}
      <output aria-label="质量扫描状态">{status}</output>
      {report && (<>
          <output aria-label="质量扫描摘要">
            {report.sampling.evaluated} 姿态，{report.summary.total} 问题
            {report.sampling.truncated ? '（覆盖截断）' : ''}
          </output>
          <ul>
            {report.findings.map((finding, index) => (<li key={index}>
                <QualityFindingDetails finding={finding} document={doc} session={session}/>
                <button disabled={!session || !finding.evidence.pose} onClick={() => {
                    try {
                        if (session!.inspectAutoKey())
                            throw new Error('请先关闭自动打帧再定位问题');
                        const pose = finding.evidence.pose as Record<string, number>;
                        session!.updatePreviewParameters(Object.fromEntries(doc.parameters.map((p) => [p.id, pose[p.id] ?? p.defaultValue])), session!.inspect().time);
                        setError('');
                    }
                    catch (e) {
                        setError(String(e));
                    }
                }}>
                  预览问题姿态 {index + 1}
                </button>
              </li>))}
          </ul>
        </>)}
      {error && <p role="alert">{error}</p>}
    </fieldset>);
}
