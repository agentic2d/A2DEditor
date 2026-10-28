export interface ColorRgb {
    readonly red: number;
    readonly green: number;
    readonly blue: number;
}
export type ChannelValue = {
    readonly kind: 'Scalar';
    readonly value: number;
} | {
    readonly kind: 'Color';
    readonly color: ColorRgb;
} | {
    readonly kind: 'Flag';
    readonly flag: boolean;
};
