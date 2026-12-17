import json, os
def outline(): d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex', 'mascot.json'))); return d['pts'], d['size']
