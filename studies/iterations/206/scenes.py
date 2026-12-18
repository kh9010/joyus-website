import json, sys
P = sys.argv[1]; I = 'C:/Users/divya/Work/Renpy Game Trial/joyus-website/studies/iterations/'
q = sys.argv[2] == 'q'; exp = float(sys.argv[3]) if len(sys.argv) > 3 else 0.3
base = {'size': [800, 500] if q else [1600, 1000], 'samples': 24 if q else 128, 'hdr': P + '/../studio.hdr', 'hdr_rot': 40,
        'hdr_strength': 0.3, 'key_energy': 34, 'key_size': 0.7, 'key_loc': [-0.6, 0.55, 1.3], 'exposure': exp, 'wood': P + '/..', 'gap': 0.0025}
def pg(img, w, x, y, rot): return {'img': I + img, 'w': w, 'x': x, 'y': y, 'rot': rot}
top = {'loc': [0, -0.06, 1.02], 'look': [0, 0, 0], 'lens': 50}
def close(x, y): return {'loc': [x + 0.1, y - 0.3, 0.3], 'look': [x, y + 0.01, 0], 'lens': 50, 'focus': [x, y, 0], 'f': 8}
S = {
 'rachna': ([{'hex': '#f7d6cc'}, {'hex': '#e4917b', 'x': .58, 'w': .7, 'h': 4, 'z': .0001}],
   [pg('129/img/vg-aesthetic.jpg', .28, -.16, .13, -5), pg('129/img/cover-spread.jpg', .28, .15, .14, 4),
    pg('129/img/values-spread.jpg', .26, .17, -.12, 7), pg('129/img/who-is-rachna.jpg', .3, -.06, -.07, -3)],
   [{'kind': 'pencil', 'x': .05, 'y': .27, 'rot': 12, 'hex': '#c7372f'}], (-.06, -.07)),
 'pratham': ([{'hex': '#cdeee0'}, {'hex': '#c3d8f5', 'y': .6, 'w': 4, 'h': .8, 'z': .0001}],
   [pg('192/img/deck-p36.jpg', .3, -.1, .1, -5), pg('192/img/survey.jpg', .3, .08, -.08, 4)],
   [{'kind': 'pencil', 'x': .24, 'y': .14, 'rot': -60, 'hex': '#3f7fd4'}, {'kind': 'ball', 'x': -.26, 'y': -.15, 'r': .022, 'hex': '#8fd16a'}], (.08, -.08)),
 'tbx': ([{'hex': '#f8de7e'}, {'hex': '#cdbff4', 'x': -.6, 'w': .7, 'h': 4, 'z': .0001}],
   [pg('150/img/pitch-9.jpg', .27, -.15, .14, 5), pg('150/img/syndicate-16.jpg', .27, .16, .13, -4),
    pg('150/img/angels-13.jpg', .25, .19, -.13, 6), pg('150/img/story-8.jpg', .3, -.03, -.06, -2)],
   [{'kind': 'pencil', 'x': -.27, 'y': -.2, 'rot': 70, 'hex': '#7d55d4'}], (-.03, -.06)),
}
for k, (g, pages, props, (cx, cy)) in S.items():
    for v, cam in (('hero', top), ('close', close(cx, cy))):
        j = dict(base); j.update(ground=g, pages=pages, props=props, cam=cam)
        json.dump(j, open(f'{k}-{v}.json', 'w'))
