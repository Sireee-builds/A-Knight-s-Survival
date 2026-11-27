"""Pack the individually generated completion assets without drawing replacement art."""
from pathlib import Path
from PIL import Image
import numpy as np
import json

ROOT = Path(__file__).resolve().parent.parent
SPECS = {
    'drowned': ('drowned_bandit', (64, 96), (96, 112)),
    'mire': ('mire_crawler', (64, 64), (80, 80)),
    'hunter': ('antlered_hunter', (128, 160), (224, 192)),
    'rotheart': ('rotheart', (128, 160), (192, 176)),
}

def hard_image(path):
    pixels = np.array(Image.open(path).convert('RGBA'))
    pixels[:, :, 3] = np.where(pixels[:, :, 3] >= 180, 255, 0)
    pixels[pixels[:, :, 3] == 0, :3] = 0
    return Image.fromarray(pixels)

def pack_deaths():
    folder = ROOT / 'assets/enemy_deaths'
    manifest = json.loads((folder / 'manifest.json').read_text(encoding='utf-8'))
    for name, (living, live_cell, cell) in SPECS.items():
        source = ROOT / f'assets/incoming/completion-{name}-death.png'
        im = hard_image(source)
        frames = []
        for row in range(4):
            for col in range(6):
                frame = im.crop((col * im.width // 6, row * im.height // 4,
                                 (col+1)*im.width // 6, (row+1)*im.height // 4))
                box = frame.getbbox()
                assert box, (name, row, col)
                frames.append(frame.crop(box))
        live = Image.open(ROOT / f'assets/seed_of_sorrow/{living}.png').convert('RGBA')
        live_box = live.crop((0, 0, *live_cell)).getbbox()
        target_height = live_box[3] - live_box[1]
        # One common scale across every direction and every stage of the collapse.
        scale = min(target_height / frames[0].height,
                    (cell[0]-4)/max(f.width for f in frames),
                    (cell[1]-4)/max(f.height for f in frames))
        sheet = Image.new('RGBA', (cell[0]*6, cell[1]*4))
        bottom = cell[1] - (live_cell[1] - live_box[3])
        bounds = []
        for i, frame in enumerate(frames):
            frame = frame.resize((max(1, round(frame.width*scale)),
                                  max(1, round(frame.height*scale))), Image.Resampling.NEAREST)
            x, y = (cell[0]-frame.width)//2, bottom-frame.height
            sheet.alpha_composite(frame, ((i%6)*cell[0]+x, (i//6)*cell[1]+y))
            b = frame.getbbox()
            bounds.append([x+b[0], y+b[1], x+b[2], y+b[3]])
        sheet.save(folder / f'{name}_death.png')
        manifest[f'{name}_death'] = {
            'cell': cell, 'grid': [6, 4], 'frame_bounds': bounds,
            'source': str(source.relative_to(ROOT)).replace('\\', '/'),
            'prompt': f'assets/incoming/completion-{name}-death-prompt.txt',
            'generator': 'image_gen', 'duration': 1.45 if name in ['hunter','rotheart'] else 1.0,
            'living_reference': f'assets/seed_of_sorrow/{living}.png',
            'shared_scale': scale, 'contact_baseline': bottom,
        }
    (folder / 'manifest.json').write_text(json.dumps(manifest, indent=2)+'\n', encoding='utf-8')

def pack_spore():
    folder = ROOT / 'assets/seed_of_sorrow'
    im = hard_image(ROOT / 'assets/incoming/completion-spore.png')
    frames = []
    for i in range(4):
        frame = im.crop((i*im.width//4, 0, (i+1)*im.width//4, im.height))
        frames.append(frame.crop(frame.getbbox()))
    scale = min(36/max(f.width for f in frames), 36/max(f.height for f in frames))
    sheet = Image.new('RGBA', (160, 40))
    bounds = []
    for i, f in enumerate(frames):
        f = f.resize((round(f.width*scale), round(f.height*scale)), Image.Resampling.NEAREST)
        x, y = (40-f.width)//2, (40-f.height)//2
        sheet.alpha_composite(f, (i*40+x, y))
        b = f.getbbox(); bounds.append([x+b[0], y+b[1], x+b[2], y+b[3]])
    sheet.save(folder / 'rotheart_spore.png')
    # Keep the original 30-file brief manifest exact; additions have their own manifest.
    (folder/'completion-manifest.json').write_text(json.dumps({'rotheart_spore': {
        'cell': [40,40], 'grid': [4,1], 'frame_bounds': bounds, 'generator':'image_gen',
        'source':'assets/incoming/completion-spore.png',
        'prompt':'assets/incoming/completion-spore-prompt.txt'
    }}, indent=2)+'\n', encoding='utf-8')

if __name__ == '__main__':
    pack_deaths()
    pack_spore()
    print('Packed four directional death atlases and the four-frame Rotheart spore.')
