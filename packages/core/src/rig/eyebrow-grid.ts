export function eyebrowGrid(vertexCount: number, height: number, frameHeight: number, browLift = 12) {
    const f = Math.fround;
    return [-1, 0, 1].map((value) => {
        const delta = new Float32Array(vertexCount * 2);
        const dy = f(f(f(f(-value * f(height)) * f(browLift)) / 100) / f(frameHeight));
        for (let index = 1; index < delta.length; index += 2)
            delta[index] = dy;
        return delta;
    });
}
