import type { EditorKernel } from '../../edit/src/kernel';
import { createSdkMotionRenderer } from './sdk-motion-renderer';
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
                const controller = new AbortController();
                this.release = () => controller.abort();
                const renderer = await createSdkMotionRenderer(snapshot.document, motion.id, this.canvas, controller.signal);
                if (generation !== this.generation) {
                    renderer.dispose();
                    return this.status();
                }
                this.release = renderer.dispose;
                this.draw = () => renderer.draw(this.state.time);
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
