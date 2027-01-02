'use strict';
// Stage the shared pages, then copy them into the native module for both platforms.
const {execFileSync} = require('node:child_process');
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '../..'), site = path.join(__dirname, 'modules/film-night/ios/assets/site');
execFileSync(process.platform === 'win32' ? 'python' : 'python3', ['scripts/build.py', 'mobile'], {cwd: root, stdio: 'inherit'});
fs.rmSync(site, {recursive: true, force: true});
fs.cpSync(path.join(root, 'dist/mobile/site'), site, {recursive: true});
