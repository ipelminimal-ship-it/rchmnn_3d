const MIP_COLORS = [
    '#e63946', 
    '#f77f00', 
    '#fcbf49', 
    '#2a9d8f',  
    '#3a86ff' 
];

function createMipLevelCanvas(size, level, bgColor) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, size, size);

    if (size >= 128) {
        const cols = 4;
        const rows = 8;
        const cellW = size / cols;
        const cellH = size / rows;

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                if ((row + col) % 2 === 1) {
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
                    ctx.fillRect(col * cellW, row * cellH, cellW, cellH);
                }

                ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
                ctx.lineWidth = Math.max(1, size / 512);
                ctx.strokeRect(col * cellW, row * cellH, cellW, cellH);

                const cx = col * cellW + cellW * 0.5;
                const cy = row * cellH + cellH * 0.5;

                ctx.save();
                ctx.translate(cx, cy);
                // Компенсация пропорций ячеек 4x8, чтобы текст на фигуре выглядел ровно
                ctx.scale(1.8, 1.0);
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';

                // Цифра MIP-уровня (0..4)
                const numFont = Math.floor(cellH * 0.54);
                ctx.font = `bold ${numFont}px Arial`;
                if (cellH >= 32) {
                    ctx.lineWidth = Math.max(1.5, cellH * 0.06);
                    ctx.strokeStyle = '#000000';
                    ctx.strokeText(String(level), 0, -cellH * 0.12);
                }
                ctx.fillStyle = '#ffffff';
                ctx.fillText(String(level), 0, -cellH * 0.12);

                // Небольшой текст vggi под цифрой
                const tagFont = Math.max(5, Math.floor(cellH * 0.22));
                ctx.font = `bold ${tagFont}px Arial`;
                if (cellH >= 32) {
                    ctx.lineWidth = Math.max(1, cellH * 0.03);
                    ctx.strokeStyle = '#000000';
                    ctx.strokeText('vggi', 0, cellH * 0.28);
                }
                ctx.fillStyle = '#ffffff';
                ctx.fillText('vggi', 0, cellH * 0.28);

                ctx.restore();
            }
        }
    }

    return canvas;
}

function LoadMipmapTexture(baseSize = 2048) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST);

    const maxLevel = MIP_COLORS.length - 1; // 4 (5 уровней: 0..4)
    let size = baseSize;
    let level = 0;

    while (size >= 1) {
        const displayLevel = Math.min(level, maxLevel);
        const color = MIP_COLORS[displayLevel];
        const mipCanvas = createMipLevelCanvas(size, displayLevel, color);

        gl.texImage2D(
            gl.TEXTURE_2D,
            level,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            mipCanvas
        );

        size >>= 1;
        level++;
    }

    return texture;
}