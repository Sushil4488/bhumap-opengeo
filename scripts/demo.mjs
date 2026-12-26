import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n')
const html=read('demo/index.in').replace('/*CORE*/',()=>read('dist/core.js').replaceAll('export function','function'))
const hash=createHash('sha256').update(html.split('<script>')[1].split('</script>')[0]).digest('base64')
writeFileSync('dist/BhuMap_OpenGeo_Core_v1.0.html',html.replace('LICENSETEXT',read('LICENSE')).replace('sha256-HASH','sha256-'+hash))
