# Generates the HEXFALL launcher icon (a glowing comet over a hexling eye) as PNGs, no dependencies.
import zlib, struct, math, os, sys

def png(path, w, h, px):
    raw = b''.join(b'\x00' + bytes(px[y*w*4:(y+1)*w*4]) for y in range(h))
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0))
                           + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b''))

def render(N):
    px = bytearray(N*N*4)
    for y in range(N):
        for x in range(N):
            u, v = (x + .5)/N, (y + .5)/N
            # rounded square mask
            dx, dy = max(abs(u-.5)-.32, 0), max(abs(v-.5)-.32, 0)
            if math.hypot(dx, dy) > .18: continue
            # night gradient
            r, g, b = 10 + 20*v, 12 + 14*v, 36 + 40*v
            # aurora streak
            a = math.exp(-((v - (.28 + .06*math.sin(u*9)))*14)**2)
            r += 20*a; g += 160*a; b += 120*a
            # lake line
            if v > .78: r, g, b = r*.6, g*.7, b*.9 + 10
            # comet glow + trail
            cx, cy = .62, .36
            d = math.hypot(u-cx, v-cy)
            glow = math.exp(-(d/.16)**2)
            r += 255*glow; g += 130*glow; b += 40*glow
            t = (cx - u)*.8 + (v - cy)*.6
            perp = abs((v - cy) + (u - cx)*.75)
            if 0 < t < .55 and perp < .06*(1 - t/.55):
                k = (1 - t/.55)
                r += 255*k; g += 170*k; b += 60*k
            if d < .085: r, g, b = 255, 240, 170
            # hexling eye (purple ring, yellow iris)
            ex, ey = .40, .62
            e = math.hypot((u-ex)*1.0, (v-ey)*1.25)
            if e < .2: r, g, b = 160, 80, 230
            if e < .15: r, g, b = 250, 245, 230
            if e < .085: r, g, b = 255, 225, 70
            if e < .04: r, g, b = 20, 10, 30
            i = (y*N + x)*4
            px[i:i+4] = bytes([min(255, int(r)), min(255, int(g)), min(255, int(b)), 255])
    return px

out = sys.argv[1]
for name, n in [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]:
    d = os.path.join(out, 'mipmap-' + name); os.makedirs(d, exist_ok=True)
    png(os.path.join(d, 'ic_launcher.png'), n, n, render(n))
print('icons ok')
