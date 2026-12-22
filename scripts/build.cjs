const { files, root } = require('./site.cjs')
const path = require('node:path')
const fs = require('node:fs/promises')
async function build() {
  const target = path.join(root, 'dist')
  await fs.mkdir(target, { recursive: true })
  for (const file of files) {
    await fs.cp(path.join(root, file), path.join(target, file), { recursive: true })
  }
  console.log('Static invitation saved in dist/')
}
build().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
