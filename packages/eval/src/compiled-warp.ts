const imul = Math.imul;
const numberToInt = (value: number): number => value | 0;
export function warpInGrid(cp: Float32Array, cols: number, rows: number, bilinear: boolean, u: number, v: number, out: Float32Array, outIndex: number): boolean {
    if (u < 0.0 || v < 0.0 || u >= 1.0 || v >= 1.0) {
        return false;
    }
    const pointsPerRow = (cols + 1) | 0;
    const gridU = cols * u;
    const gridV = rows * v;
    const cellU = gridU - numberToInt(gridU);
    const cellV = gridV - numberToInt(gridV);
    const cellIndex = (imul(numberToInt(gridV), pointsPerRow) + numberToInt(gridU)) | 0;
    const p00 = imul(cellIndex, 2);
    const p10 = imul((cellIndex + 1) | 0, 2);
    const p01 = imul((cellIndex + pointsPerRow) | 0, 2);
    const p11 = imul((((cellIndex + pointsPerRow) | 0) + 1) | 0, 2);
    if (!bilinear) {
        if (cellU + cellV <= 1.0) {
            out[outIndex] = cp[p10]! * cellU + cp[p00]! * (1 - cellU - cellV) + cp[p01]! * cellV;
            out[(outIndex + 1) | 0] =
                (1 - cellU - cellV) * cp[(p00 + 1) | 0]! +
                    cp[(p10 + 1) | 0]! * cellU +
                    cp[(p01 + 1) | 0]! * cellV;
        }
        else {
            const weight = cellU - 1 + cellV;
            out[outIndex] = cp[p01]! * (1 - cellU) + cp[p11]! * weight + cp[p10]! * (1 - cellV);
            out[(outIndex + 1) | 0] =
                weight * cp[(p11 + 1) | 0]! +
                    (1 - cellU) * cp[(p01 + 1) | 0]! +
                    (1 - cellV) * cp[(p10 + 1) | 0]!;
        }
    }
    else {
        const invCellV = 1 - cellV;
        out[outIndex] =
            cp[p10]! * cellU * invCellV +
                cp[p00]! * (1 - cellU) * invCellV +
                cp[p01]! * (1 - cellU) * cellV +
                cp[p11]! * cellU * cellV;
        out[(outIndex + 1) | 0] =
            invCellV * cp[(p10 + 1) | 0]! * cellU +
                cp[(p00 + 1) | 0]! * (1 - cellU) * invCellV +
                (1 - cellU) * cp[(p01 + 1) | 0]! * cellV +
                cellU * cp[(p11 + 1) | 0]! * cellV;
    }
    return true;
}
export function warpExtrap(cp: Float32Array, cols: number, rows: number, u: number, v: number, out: Float32Array, outIndex: number): void {
    const pointsPerRow = (cols + 1) | 0;
    const lastRowBase = imul(rows, pointsPerRow);
    const topLeftX = cp[0]!;
    const topLeftY = cp[1]!;
    const topRightX = cp[imul(cols, 2)]!;
    const topRightY = cp[(imul(cols, 2) + 1) | 0]!;
    const botLeftX = cp[imul(lastRowBase, 2)]!;
    const botLeftY = cp[(imul(lastRowBase, 2) + 1) | 0]!;
    const botRightX = cp[imul((cols + lastRowBase) | 0, 2)]!;
    const botRightY = cp[(imul((cols + lastRowBase) | 0, 2) + 1) | 0]!;
    const gridU = cols * u;
    const gridV = rows * v;
    const dUx = (botRightX - topLeftX + (topRightX - botLeftX)) * 0.5;
    const dVx = (botRightX - topLeftX - (topRightX - botLeftX)) * 0.5;
    const dUy = (botRightY - topLeftY + (topRightY - botLeftY)) * 0.5;
    const dVy = (botRightY - topLeftY - (topRightY - botLeftY)) * 0.5;
    const originX = (topLeftX + topRightX + botLeftX + botRightX) * 0.25 - (botRightX - topLeftX) * 0.5;
    const originY = (topLeftY + topRightY + botLeftY + botRightY) * 0.25 - (botRightY - topLeftY) * 0.5;
    if (u <= -2.0 || u >= 3.0 || v <= -2.0 || v >= 3.0) {
        out[outIndex] = dUx * u + originX + dVx * v;
        out[(outIndex + 1) | 0] = dVy * v + dUy * u + originY;
        return;
    }
    let blendU = 0.0;
    let blendV = 0.0;
    let corner0x = 0.0;
    let corner0y = 0.0;
    let corner1x = 0.0;
    let corner1y = 0.0;
    let corner2x = 0.0;
    let corner2y = 0.0;
    let corner3x = 0.0;
    let corner3y = 0.0;
    if (u <= 0.0) {
        blendU = (u + 2.0) * 0.5;
        corner3x = originX - 2.0 * dUx;
        corner3y = originY - 2.0 * dUy;
        if (v <= 0.0) {
            corner2x = topLeftX;
            corner2y = topLeftY;
            blendV = (v + 2.0) * 0.5;
            corner1x = originX - 2.0 * dVx;
            corner0x = corner3x - 2.0 * dVx;
            corner1y = originY - 2.0 * dVy;
            corner0y = corner3y - 2.0 * dVy;
        }
        else if (v < 1.0) {
            let loIdx = numberToInt(gridV);
            let edgeHi;
            let hiIdx;
            if (rows === loIdx) {
                loIdx = (rows - 1) | 0;
                hiIdx = rows;
                edgeHi = rows;
            }
            else {
                hiIdx = (loIdx + 1) | 0;
                edgeHi = (loIdx + 1) | 0;
            }
            blendV = gridV - loIdx;
            const edgeLo = loIdx / rows;
            corner1x = cp[imul(imul(loIdx, pointsPerRow), 2)]!;
            corner1y = cp[(imul(imul(loIdx, pointsPerRow), 2) + 1) | 0]!;
            corner2x = cp[imul(imul(hiIdx, pointsPerRow), 2)]!;
            corner2y = cp[(imul(imul(hiIdx, pointsPerRow), 2) + 1) | 0]!;
            corner0x = edgeLo * dVx + corner3x;
            corner0y = edgeLo * dVy + corner3y;
            corner3x = (edgeHi / rows) * dVx + corner3x;
            corner3y = (edgeHi / rows) * dVy + corner3y;
        }
        else {
            corner1x = botLeftX;
            corner1y = botLeftY;
            blendV = (v - 1.0) * 0.5;
            corner0x = corner3x + dVx;
            corner0y = corner3y + dVy;
            corner3x = 3.0 * dVx + corner3x;
            corner2x = 3.0 * dVx + originX;
            corner3y = 3.0 * dVy + corner3y;
            corner2y = 3.0 * dVy + originY;
        }
    }
    else if (u < 1.0) {
        if (v <= 0.0) {
            let loIdx_0 = numberToInt(gridU);
            let edgeX;
            let edgeY;
            let edgeHi_0;
            if (cols === loIdx_0) {
                loIdx_0 = (cols - 1) | 0;
                edgeX = topRightX;
                edgeY = topRightY;
                edgeHi_0 = cols;
            }
            else {
                edgeX = cp[imul((loIdx_0 + 1) | 0, 2)]!;
                edgeY = cp[(imul((loIdx_0 + 1) | 0, 2) + 1) | 0]!;
                edgeHi_0 = (loIdx_0 + 1) | 0;
            }
            corner2y = edgeY;
            blendV = (v + 2.0) * 0.5;
            blendU = gridU - loIdx_0;
            const edgeLo_0 = loIdx_0 / cols;
            corner3x = cp[imul(loIdx_0, 2)]!;
            corner3y = cp[(imul(loIdx_0, 2) + 1) | 0]!;
            corner2x = edgeX;
            corner0x = edgeLo_0 * dUx + originX - 2.0 * dVx;
            corner0y = edgeLo_0 * dUy + originY - 2.0 * dVy;
            corner1x = (edgeHi_0 / cols) * dUx + originX - 2.0 * dVx;
            corner1y = (edgeHi_0 / cols) * dUy + originY - 2.0 * dVy;
        }
        else if (v >= 1.0) {
            let loIdx_1 = numberToInt(gridU);
            let edgeHi_1;
            let hiIdx_0;
            if (cols === loIdx_1) {
                loIdx_1 = (cols - 1) | 0;
                hiIdx_0 = cols;
                edgeHi_1 = cols;
            }
            else {
                hiIdx_0 = (loIdx_1 + 1) | 0;
                edgeHi_1 = (loIdx_1 + 1) | 0;
            }
            blendV = (v - 1.0) * 0.5;
            blendU = gridU - loIdx_1;
            const edgeLo_1 = loIdx_1 / cols;
            corner0x = cp[imul((loIdx_1 + lastRowBase) | 0, 2)]!;
            corner0y = cp[(imul((loIdx_1 + lastRowBase) | 0, 2) + 1) | 0]!;
            corner1x = cp[imul((lastRowBase + hiIdx_0) | 0, 2)]!;
            corner1y = cp[(imul((lastRowBase + hiIdx_0) | 0, 2) + 1) | 0]!;
            corner2x = (edgeHi_1 / cols) * dUx + originX + 3.0 * dVx;
            corner3x = edgeLo_1 * dUx + originX + 3.0 * dVx;
            corner3y = edgeLo_1 * dUy + originY + 3.0 * dVy;
            corner2y = (edgeHi_1 / cols) * dUy + originY + 3.0 * dVy;
        }
        else {
            out[outIndex] = originX + dUx * u + dVx * v;
            out[(outIndex + 1) | 0] = originY + dVy * v + dUy * u;
            return;
        }
    }
    else {
        blendU = (u - 1.0) * 0.5;
        corner2x = 3.0 * dUx + originX;
        corner2y = 3.0 * dUy + originY;
        if (v <= 0.0) {
            corner3x = topRightX;
            corner3y = topRightY;
            blendV = (v + 2.0) * 0.5;
            corner0x = originX + dUx - 2.0 * dVx;
            corner1x = corner2x - 2.0 * dVx;
            corner1y = corner2y - 2.0 * dVy;
            corner0y = originY + dUy - 2.0 * dVy;
        }
        else if (v < 1.0) {
            let loIdx_2 = numberToInt(gridV);
            let edgeHi_2;
            let hiIdx_1;
            if (rows === loIdx_2) {
                loIdx_2 = (rows - 1) | 0;
                hiIdx_1 = rows;
                edgeHi_2 = rows;
            }
            else {
                hiIdx_1 = (loIdx_2 + 1) | 0;
                edgeHi_2 = (loIdx_2 + 1) | 0;
            }
            blendV = gridV - loIdx_2;
            corner0x = cp[imul((imul(loIdx_2, pointsPerRow) + cols) | 0, 2)]!;
            corner0y = cp[(imul((imul(loIdx_2, pointsPerRow) + cols) | 0, 2) + 1) | 0]!;
            corner3x = cp[imul((imul(hiIdx_1, pointsPerRow) + cols) | 0, 2)]!;
            corner3y = cp[(imul((imul(hiIdx_1, pointsPerRow) + cols) | 0, 2) + 1) | 0]!;
            const edgeLo_2 = loIdx_2 / rows;
            corner1x = edgeLo_2 * dVx + corner2x;
            corner1y = edgeLo_2 * dVy + corner2y;
            corner2x = (edgeHi_2 / rows) * dVx + corner2x;
            corner2y = (edgeHi_2 / rows) * dVy + corner2y;
        }
        else {
            corner0x = botRightX;
            corner0y = botRightY;
            blendV = (v - 1.0) * 0.5;
            corner1x = corner2x + dVx;
            corner1y = corner2y + dVy;
            corner3x = originX + dUx + 3.0 * dVx;
            corner2x = 3.0 * dVx + corner2x;
            corner3y = originY + dUy + 3.0 * dVy;
            corner2y = 3.0 * dVy + corner2y;
        }
    }
    if (blendU + blendV <= 1.0) {
        out[outIndex] = (corner1x - corner0x) * blendU + corner0x + (corner3x - corner0x) * blendV;
        out[(outIndex + 1) | 0] =
            (corner1y - corner0y) * blendU + corner0y + (corner3y - corner0y) * blendV;
    }
    else {
        out[outIndex] =
            (corner3x - corner2x) * (1.0 - blendU) + corner2x + (corner1x - corner2x) * (1.0 - blendV);
        out[(outIndex + 1) | 0] =
            (1.0 - blendU) * (corner3y - corner2y) + corner2y + (1.0 - blendV) * (corner1y - corner2y);
    }
}
