from PIL import Image
import sys

def despill(im):
    im = im.convert('RGBA')
    px = im.load(); w,h = im.size
    changed=0; killed=0
    for y in range(h):
        for x in range(w):
            r,g,b,a = px[x,y]
            if a==0: continue
            m = min(r,b) - g
            if m <= 10: continue
            k = min(1.0, m / 255.0)
            na = a * (1.0 - k)
            if na < 6:
                px[x,y] = (0,0,0,0); killed+=1
            else:
                denom = 1.0 - k
                nr = int(max(0, min(255, (r - k*255.0)/denom)))
                nb = int(max(0, min(255, (b - k*255.0)/denom)))
                ng = int(max(0, min(255, g/denom)))
                px[x,y] = (nr, ng, nb, int(na))
            changed+=1
    return im, changed, killed

if __name__ == '__main__':
    dry = '--write' not in sys.argv
    files = ['public/objects/nature-props.png','public/props-story/props-story.png','public/objects/wave3-objects.png','public/objects/objects.png','public/art-wave3/city-buildings.png','public/props-wave2/props-wave2.png']
    for f in files:
        im = Image.open(f)
        out, ch, kill = despill(im)
        # count remaining magenta
        px = out.load(); w,h = out.size; rem=0
        for y in range(h):
            for x in range(w):
                r,g,b,a = px[x,y]
                if a>20 and min(r,b)-g > 30: rem+=1
        print(f, 'changed', ch, 'killed', kill, 'remaining', rem)
        if not dry:
            out.save(f, optimize=True)
