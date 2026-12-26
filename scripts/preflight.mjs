import {execFileSync} from 'node:child_process'
import {readFileSync,lstatSync} from 'node:fs'
import assert from 'node:assert/strict'
const manifest = JSON.parse(readFileSync('package.json'))
assert.equal(manifest.private,true,'Package publishing guard removed')
const files = execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean)
assert(files.includes('README.md') && files.includes('dist/core.js'))
for(const path of files){
  assert(!/(^|\/)(node_modules|\.env[^/]*|\.venv|\.gitmodules)(\/|$)|\.(pem|key|p12|pdf|zip|sqlite|xlsx|csv|log)$/i.test(path),path)
  assert(lstatSync(path).isFile() && lstatSync(path).size < 1000000,path)
  const text=readFileSync(path,'utf8')
  assert(!/-----BEGIN [A-Z ]*PRIVATE KEY-----|github_pat_[A-Za-z0-9_]{30,}|sk-[a-zA-Z0-9_-]{32,}|\/workspace\/scratch\//.test(text),path)
}
console.log(files.length,'tracked files passed basic packaging checks. Manual rights review still required.')
