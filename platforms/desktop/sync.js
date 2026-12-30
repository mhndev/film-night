'use strict';
// Stage the shared pages, then copy them next to the Electron entry point.
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../..'),site=path.join(__dirname,'site');
execFileSync(process.platform==='win32'?'python':'python3',['scripts/build.py','desktop'],{cwd:root,stdio:'inherit'});
fs.rmSync(site,{recursive:true,force:true});
fs.cpSync(path.join(root,'dist/desktop/site'),site,{recursive:true});
