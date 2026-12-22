const { server } = require('./site.cjs')
const site = server()
site.listen(Number(process.env.PORT || 5173), '127.0.0.1', () => {
  console.log('Preview at http://127.0.0.1:' + site.address().port)
})
