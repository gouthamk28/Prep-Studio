const fs = require('node:fs')
const { spawnSync } = require('node:child_process')
process.chdir(__dirname)
const read = file => fs.readFileSync('src/' + file, 'utf8')
const order = JSON.parse(read('order.json'))
const js = order.map(name => {
  const part = read(name + '.js')
  if (name !== 'bank') return part
  return part.replace(/{{([a-z-]+)}}/g, (_, id) =>
    JSON.stringify(JSON.parse(read('data/' + id + '.json'))))
}).join('')
if (/<\/script\b/i.test(js)) throw Error('Escape closing script tags in the JavaScript source')
const check = spawnSync(process.execPath, ['--input-type=module', '--check'], {input:js,encoding:'utf8'})
if (check.status !== 0) throw Error(check.stderr || check.error)
const html = read('page.html').replace(/{{([a-z-]+)}}/g, (_, key) =>
  key === 'app' ? js : read(key + '.css'))
fs.mkdirSync('dist', {recursive:true})
fs.writeFileSync('dist/index.html',html)
console.log('Built dist/index.html')
