import { useEffect, useMemo, useState } from 'react';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import type { MotionConstraintReport } from '../../../packages/eval/src/motion-constraints';
import type { EditorDocument } from '../../../packages/model/src/document';
import {
    createMotionConstraints, getMotionConstraints, isPalmBound, matchesAppleRabbit, validateMotionConstraints,
    type MotionConstraints, type PalmBinding,
} from '../../../packages/model/src/motion-constraints';
import { EditorDialog } from './EditorDialog';
import './motion-constraints.css';

interface Props {
    kernel: EditorWorkspace;
    document: EditorDocument;
    revision: number;
    currentMotion: string;
    disabled: boolean;
}

export function MotionConstraintsPanel(props: Props) {
    const [open, setOpen] = useState(false);
    const rules = useMemo(() => getMotionConstraints(props.document), [props.document]);
    return <>
        <button type="button" className="constraints-launcher" aria-label="动作约束" aria-haspopup="dialog"
            disabled={props.disabled} onClick={() => setOpen(true)}
            title={rules?.enabled ? 'AI 写入前强制检查已启用' : '设置动作约束'}>
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
                strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M10 2 17 5v4q0 6-7 9-7-3-7-9V5Z" />
                {rules?.enabled && <path d="m7 10 2 2 4-4"/>}
            </svg>
            动作约束
        </button>
        {open && <ConstraintsDialog {...props} initialRules={rules} close={() => setOpen(false)}/>}
    </>;
}

function ConstraintsDialog({ kernel, document: doc, revision, currentMotion, initialRules, disabled, close }: Props & {
    initialRules?: MotionConstraints;
    close: () => void;
}) {
    const [openedAt] = useState(revision);
    const stale = openedAt !== revision;
    const [rules, setRules] = useState(() => initialRules ?? createMotionConstraints());
    const motions = doc.authoring?.motions ?? [];
    const [motionId, setMotionId] = useState(() =>
        motions.find(m => m.id === currentMotion)?.id ?? motions[0]?.id ?? '');
    const [checking, setChecking] = useState(false);
    const [report, setReport] = useState<MotionConstraintReport>();
    const [error, setError] = useState('');
    const apple = useMemo(() => matchesAppleRabbit(doc), [doc]);

    // Keep each test isolated. Changing the action, editing a rule or closing the dialog
    // terminates the previous evaluation without detaching any document buffers.
    useEffect(() => {
        if (!checking || stale) return;
        let worker: Worker | undefined;
        const finish = ({ report, error }: { report?: MotionConstraintReport; error?: string }) => {
            setReport(report);
            setError(error ?? '');
            setChecking(false);
        };
        try {
            const testRules = { ...rules, enabled: true };
            validateMotionConstraints(testRules, doc);
            worker = new Worker(new URL('./workers/motion-constraints.worker.ts', import.meta.url), { type: 'module' });
            worker.onmessage = ({ data }) => finish(data);
            worker.onerror = event => finish({ error: event.message || '检查未完成，请重试。' });
            worker.postMessage([doc, motionId, testRules]);
        }
        catch (e) {
            finish({ error: e instanceof Error ? e.message : String(e) });
        }
        return () => worker?.terminate();
    }, [checking, stale, doc, motionId, rules]);

    function reset() {
        setChecking(false);
        setReport(undefined);
        setError('');
    }
    function update(patch: Partial<MotionConstraints>) {
        reset();
        setRules({ ...rules, ...patch });
    }
    function save() {
        try {
            if (kernel.inspect().revision !== openedAt) throw new Error('工程已更新，请重新打开动作约束。');
            kernel.setMotionConstraints(rules);
            close();
        }
        catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    }

    return <EditorDialog title="动作约束" onCancel={close} cancelLabel="取消"
        confirm={{ label: '保存约束', disabled: stale || disabled || checking || !doc.authoring, action: save }}>
        <div className="motion-constraints">
            <div className="constraints-description">
                {apple && <span>已自动识别苹果兔</span>}
                {rules.enabled ? 'AI 通过 MCP 提交动作时，检查通过后才会写入。' : '自动检查已关闭，仍可手动检查动作。'}
            </div>
            <div className="constraints-rules">
                {([
                    ['enabled', 'AI 写入前强制检查'],
                    ['checkFace', '手不能穿脸'],
                    ['checkShoulderHeight', '手掌不过肩'],
                ] as const).map(([key, label]) =>
                    <label key={key}>
                        {label}
                        <input type="checkbox" role="switch" checked={rules[key]} onChange={e => update({ [key]: e.target.checked })}/>
                    </label>)}
            </div>
            {doc.authoring?.bones.length ?
                <Bindings document={doc} rules={rules} update={update}/> :
                <div className="constraints-hint">请先载入带骨骼的角色，再绑定脸部和手掌。</div>}
            <div className="constraints-test">
                <select aria-label="选择要检查的动作" value={motionId} disabled={!motions.length}
                    onChange={e => { reset(); setMotionId(e.target.value); }}>
                    {!motions.length && <option value="">工程中暂无动作</option>}
                    {motions.map(m => <option value={m.id} key={m.id}>
                        {m.id === currentMotion ? '当前 · ' : ''}{m.name || m.id}（{m.duration.toFixed(2)} 秒）
                    </option>)}
                </select>
                <button type="button" disabled={!motionId || stale || checking || !doc.authoring?.bones.length}
                    onClick={() => { reset(); setChecking(true); }}>
                    {checking ? '检查中…' : motionId === currentMotion && motionId ? '检查当前动作' : '检查所选动作'}
                </button>
            </div>
            {stale ? <div role="alert">工程已更新，请重新打开动作约束。</div> : <>
                {error && <div role="alert">{error}</div>}
                <div role="status">
                    {checking && '正在检查动作中的手掌位置…'}
                    {report && <Report report={report}/>}
                </div>
            </>}
        </div>
    </EditorDialog>;
}

function Report({ report }: { report: MotionConstraintReport }) {
    return <div className={report.accepted ? 'constraints-pass' : 'constraints-fail'}>
        <strong>{report.accepted ? '检查通过' : '检查未通过'}</strong> · 已检查 {report.poses} 个姿势
        {report.violations.map((v, index) =>
            <div className="constraints-violation" key={index}>
                <div>{v.side} · {v.mesh} · {v.code === 'hand-face' ? '手掌与脸重叠' : '手掌高于肩膀'} · {v.samples} 个姿势</div>
                <div>首次 {v.firstSeconds.toFixed(3)} 秒，末次 {v.lastSeconds.toFixed(3)} 秒。
                    {v.peakSeconds.toFixed(3)} 秒时{v.code === 'hand-face'
                        ? '重叠最多 ' + peakValue(v.peak * 100) + '%'
                        : '最高超出 ' + peakValue(v.peak) + ' 像素'}</div>
            </div>)}
    </div>;
}

function peakValue(value: number) {
    return value < 0.01 ? '< 0.01' : value.toFixed(2);
}

function Bindings({ document: doc, rules, update }: {
    document: EditorDocument;
    rules: MotionConstraints;
    update: (patch: Partial<MotionConstraints>) => void;
}) {
    const [expanded, setExpanded] = useState(!rules.palms.length);
    const meshes = doc.meshes.map(m => <option key={m.id} value={m.id}>{m.id}</option>);
    const add = () => update({ palms: [...rules.palms, {
        mesh: '', side: rules.palms.length % 2 ? '画面右侧' : '画面左侧', shoulder: '', end: '',
    }] });
    return <details className="constraints-bindings" open={expanded} onToggle={e => setExpanded(e.currentTarget.open)}>
        <summary>网格与骨骼绑定 · {rules.palms.length} 个手掌网格</summary>
        {expanded && <>
            <label>脸部网格
                <select value={rules.face} onChange={e => update({ face: e.target.value })}>
                    <option value="">选择脸部网格</option>
                    {meshes}
                </select>
            </label>
            {rules.palms.map((p, index) => <PalmRow key={index} document={doc} palm={p} index={index}
                update={value => update({ palms: rules.palms.map((row, n) => index === n ? value : row) })}
                remove={() => update({ palms: rules.palms.filter((_, n) => n !== index) })}/>)}
            {rules.palms.length < 8 && <button type="button" onClick={add}>＋ 添加手掌绑定</button>}
        </>}
    </details>;
}

function PalmRow({ document: doc, palm, index, update, remove }: {
    document: EditorDocument;
    palm: PalmBinding;
    index: number;
    update: (palm: PalmBinding) => void;
    remove: () => void;
}) {
    const bones = doc.authoring!.bones;
    const candidates = useMemo(() => palm.mesh ? bones.filter(b => b.parentId &&
        isPalmBound(doc, { mesh: palm.mesh, shoulder: b.parentId, end: b.id })) : [], [doc, bones, palm.mesh]);
    const shoulders = bones.filter(b => candidates.some(child => child.parentId === b.id));
    const ends = candidates.filter(b => b.parentId === palm.shoulder);
    const boneOption = (b: typeof bones[number]) =>
        <option key={b.id} value={b.id}>{b.name && b.name !== b.id ? b.name + ' · ' : ''}{b.id}</option>;
    return <div role="group" aria-label={'手掌绑定 ' + (index + 1)} className="constraints-palm">
        <label>位置
            <select value={palm.side} onChange={e => update({ ...palm, side: e.target.value })}>
                {Array.from(new Set(['画面左侧', '画面右侧', palm.side])).map(s => <option key={s}>{s}</option>)}
            </select>
        </label>
        <label>手掌网格
            <select value={palm.mesh} onChange={e => update({ ...palm, mesh: e.target.value, shoulder: '', end: '' })}>
                <option value="">请选择</option>
                {doc.meshes.map(m => <option key={m.id}>{m.id}</option>)}
            </select>
        </label>
        <label>肩骨
            <select value={palm.shoulder} disabled={!shoulders.length} onChange={e => {
                const shoulder = e.target.value;
                const children = candidates.filter(b => b.parentId === shoulder);
                update({ ...palm, shoulder, end: children.length === 1 ? children[0]!.id : '' });
            }}>
                <option value="">{palm.mesh && !shoulders.length ? '无关联骨骼' : '请选择'}</option>
                {shoulders.map(boneOption)}
            </select>
        </label>
        <label>末端骨骼
            <select value={palm.end} disabled={!ends.length} onChange={e => update({ ...palm, end: e.target.value })}>
                <option value="">请选择</option>
                {ends.map(boneOption)}
            </select>
        </label>
        <button type="button" aria-label={'移除手掌绑定 ' + (index + 1)} onClick={remove}>移除</button>
    </div>;
}
