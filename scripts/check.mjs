import fs from 'node:fs'
const html=fs.readFileSync('docs/index.html','utf8')
for (const [,path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if(!path.startsWith('./')||!fs.existsSync('docs/'+path))throw Error('Invalid project path '+path)
}
fs.writeFileSync('docs/.nojekyll','')
for(const f of fs.readdirSync('docs',{recursive:true})){
  if(/\.(bin|onnx|sqlite|zip|mcap|tsv|csv|map|png|jpe?g|exe)$/i.test(f))throw Error('Unexpected public file '+f)
}
console.log('Static resources verified')
