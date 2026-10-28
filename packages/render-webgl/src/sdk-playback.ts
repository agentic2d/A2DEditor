import type { EditorKernel } from '../../edit/src/kernel';
import { sampleMotion } from '../../eval/src/motion';
import { exportRuntimeArchive } from '../../formats/src/runtime-archive';
export type PlaybackCommand = {
    mode: string;
    motionId?: string;
    time?: number;
    loop?: boolean;
};
export class SdkPlayback {
    private generation = 0;
    private frame = 0;
    private release?: () => void;
    private draw?: () => void;
    private last = 0;
    private listeners = new Set<() => void>();
    private state = { phase: 'stopped', motionId: '', time: 0, duration: 0, loop: false, error: '' };
    constructor(private workspace: EditorKernel, private canvas: HTMLCanvasElement) { }
    status = () => ({ ...this.state });
    subscribe = (listener: () => void) => {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    };
    private emit() {
        for (const listener of this.listeners)
            listener();
    }
    dispose() {
        this.generation++;
        cancelAnimationFrame(this.frame);
        this.release?.();
        this.release = undefined;
        this.draw = undefined;
    }
    async control(command: PlaybackCommand) {
        const { mode } = command;
        if (!['play', 'pause', 'resume', 'stop', 'seek', 'loop', 'status'].includes(mode))
            throw new Error('Unknown playback mode');
        if (mode === 'status')
            return this.status();
        if (mode === 'play') {
            const snapshot = this.workspace.inspect();
            const motion = snapshot.document.authoring?.motions?.find((m) => m.id === command.motionId);
            if (!motion)
                throw new Error('Saved motion not found');
            this.dispose();
            const generation = this.generation;
            this.state = {
                phase: 'loading',
                motionId: motion.id,
                time: 0,
                duration: motion.duration,
                loop: command.loop ?? motion.loop,
                error: '',
            };
            this.emit();
            try {
                const bytes = await exportRuntimeArchive(snapshot.document, { geometry: 'native' });
                if (generation !== this.generation)
                    return this.status();
                const url = new URL(`${(import.meta as ImportMeta & {
                    env: {
                        BASE_URL: string;
                    };
                }).env.BASE_URL}sdk/a2d-framework.min.js`, location.href);
                const { loadA2D } = await import(url.href);
                const runtime = await loadA2D(bytes, { wasmUrl: new URL('a2d-core.wasm', url).href });
                if (generation !== this.generation) {
                    runtime.dispose();
                    return this.status();
                }
                this.release = () => runtime.dispose();
                const gl = this.canvas.getContext('webgl2', { premultipliedAlpha: true });
                if (!gl)
                    throw new Error('SDK playback requires WebGL2');
                await runtime.framework.createRenderer(gl);
                if (generation !== this.generation)
                    return this.status();
                const model = runtime.model;
                model.parameters.values.set(model.parameters.defaultValues);
                model.update();
                const bounds = [Infinity, Infinity, -Infinity, -Infinity];
                for (const vertices of model.drawables.vertexPositions as Float32Array[]) {
                    for (let i = 0; i < vertices.length; i += 2) {
                        bounds[0] = Math.min(bounds[0]!, vertices[i]!);
                        bounds[1] = Math.min(bounds[1]!, vertices[i + 1]!);
                        bounds[2] = Math.max(bounds[2]!, vertices[i]!);
                        bounds[3] = Math.max(bounds[3]!, vertices[i + 1]!);
                    }
                }
                const span = Math.max(bounds[2]! - bounds[0]!, bounds[3]! - bounds[1]!);
                if (!Number.isFinite(span) || span <= 0)
                    throw new Error('SDK playback has no geometry');
                const matrix = new Float32Array(16);
                matrix[0] = matrix[5] = 1.9 / span;
                matrix[10] = matrix[15] = 1;
                matrix[12] = (-(bounds[0]! + bounds[2]!) * matrix[0]!) / 2;
                matrix[13] = (-(bounds[1]! + bounds[3]!) * matrix[5]!) / 2;
                this.draw = () => {
                    model.parameters.values.set(model.parameters.defaultValues);
                    for (const [id, value] of Object.entries(sampleMotion(snapshot.document, motion.id, this.state.time))) {
                        const index = model.parameters.ids.indexOf(id);
                        if (index >= 0)
                            model.parameters.values[index] = value;
                    }
                    model.update();
                    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
                    gl.clearColor(0, 0, 0, 0);
                    gl.clear(gl.COLOR_BUFFER_BIT);
                    runtime.framework.draw(matrix);
                };
                this.state.phase = 'playing';
                this.last = performance.now();
                const tick = (now: number) => {
                    if (generation !== this.generation)
                        return;
                    try {
                        if (this.state.phase === 'playing') {
                            this.state.time += (now - this.last) / 1000;
                            if (this.state.time >= motion.duration) {
                                if (this.state.loop && motion.duration > 0)
                                    this.state.time %= motion.duration;
                                else {
                                    this.state.time = motion.duration;
                                    this.state.phase = 'paused';
                                }
                            }
                        }
                        this.last = now;
                        this.draw?.();
                        this.emit();
                        this.frame = requestAnimationFrame(tick);
                    }
                    catch (error) {
                        this.fail(error);
                    }
                };
                tick(this.last);
            }
            catch (error) {
                if (generation === this.generation) {
                    this.fail(error);
                    throw error;
                }
            }
        }
        else if (mode === 'stop') {
            this.dispose();
            this.state.phase = 'stopped';
            this.state.time = 0;
            this.canvas.getContext('webgl2')?.clear(WebGL2RenderingContext.COLOR_BUFFER_BIT);
        }
        else {
            if (mode === 'loop') {
                if (typeof command.loop !== 'boolean')
                    throw new Error('loop must be boolean');
                this.state.loop = command.loop;
            }
            else {
                if (!this.draw)
                    throw new Error('No loaded motion');
                if (mode === 'seek') {
                    if (typeof command.time !== 'number' || !Number.isFinite(command.time))
                        throw new Error('Finite seek time required');
                    this.state.time = Math.max(0, Math.min(this.state.duration, command.time));
                    this.state.phase = 'paused';
                    this.draw();
                }
                else {
                    this.state.phase = mode === 'pause' ? 'paused' : 'playing';
                    this.last = performance.now();
                }
            }
        }
        this.emit();
        return this.status();
    }
    private fail(error: unknown) {
        this.dispose();
        this.state.phase = 'error';
        this.state.error = String(error);
        this.emit();
    }
}
