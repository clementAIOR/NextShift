import { boutiques } from '../shared/model.ts'
import { newCodes } from './access.ts'
import { Store } from './store.ts'
import { createApp } from './http.ts'
import { resolve } from 'node:path'
import { execFile } from 'node:child_process'

const port = Number(process.env.PORT || 3000)
const host = '127.0.0.1'
const database = process.env.NEXTSHIFT_DB || resolve('data/nextshift-v2.sqlite')
const store = new Store(database)
const codes = newCodes()
const server = createApp(store, codes)
server.on('error', (err: NodeJS.ErrnoException) => {
  store.close()
  if (err.code === 'EADDRINUSE') {
    console.error('Port ' + port + ' is busy. Close the other instance or choose a different PORT.')
  } else console.error(err.message)
  process.exitCode = 1
})
server.listen(port, host, () => {
  const address = server.address()
  if (!address || typeof address === 'string') return
  const url = 'http://' + host + ':' + address.port
  console.log('Next Shift is running at ' + url + '\nPress Ctrl+C to stop.')
  console.log('\nShift codes for this session')
  for (const b of boutiques) console.log('  ' + b.name + ' (' + b.city + ')   ' + codes[b.id])
  console.log(
    '  Reset all boutiques   ' + codes.reset + '\nKeep this window open while using Next Shift.',
  )
  if (process.argv.includes('--open') && process.platform === 'darwin') {
    execFile('open', [url], (error) => {
      if (error) console.log('Open ' + url + ' in your browser.')
    })
  }
})
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(() => store.close()))
}
