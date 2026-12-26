#!/usr/bin/env python3
"""Merangkai src/ dan templates/ menjadi index.html. Jalankan: python3 tools/build.py"""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
read = lambda f: open(os.path.join(ROOT, f), encoding='utf-8').read()
code = '\n'.join(read(f'src/{f}') for f in ('engine.js', 'world.js', 'audio.js', 'game.js'))
html = read('templates/game.html').replace('/*THEME*/', read('templates/theme.css')).replace('/*CODE*/', code)
with open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8') as f:
    f.write(html)
print('index.html selesai dibuat')
