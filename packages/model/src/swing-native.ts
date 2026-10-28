export interface SwingNativeShape {
    version: 1;
    kind: 'LATERAL' | 'VERTICAL';
    fulcrum: 'TOP' | 'BOTTOM' | 'LEFT' | 'RIGHT';
    flip: boolean;
    magnitude: number;
    lift: number;
    softness: number;
    zoom: number;
    segments: number;
    parallel: number;
    placement: {
        tilt: number;
        x: number;
        y: number;
    };
}
