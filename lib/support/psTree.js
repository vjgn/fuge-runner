'use strict'

const spawn = require('child_process').spawn
const es = require('event-stream')

module.exports = function childrenOfPid(pid, callback) {
  let headers = null

  if (typeof callback !== 'function') {
    throw new Error('childrenOfPid(pid, callback) expects callback')
  }

  if (typeof pid === 'number') {
    pid = pid.toString()
  }

  let processLister
  if (process.platform === 'win32') {
    processLister = spawn('powershell.exe', [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      '"Name ProcessId ParentProcessId Status"; Get-CimInstance -ClassName Win32_Process | ForEach-Object { "{0} {1} {2} {3}" -f $_.Name, $_.ProcessId, $_.ParentProcessId, $_.Status }'
    ])
  } else {
    processLister = spawn('ps', ['-A', '-o', 'ppid,pid,stat,comm'])
  }

  es.connect(
    processLister.stdout,
    es.split(),
    es.map(function(line, cb) {
      const columns = line.trim().split(/\s+/)
      if (!headers) {
        headers = columns.map(normalizeHeader)
        return cb()
      }

      const row = {}
      const h = headers.slice()
      while (h.length) {
        row[h.shift()] = h.length ? columns.shift() : columns.join(' ')
      }

      return cb(null, row)
    }),
    es.writeArray(function(err, ps) {
      if (err) {
        return callback(err)
      }

      const parents = {}
      const children = []

      parents[pid] = true
      ps.forEach(function(proc) {
        if (parents[proc.PPID]) {
          parents[proc.PID] = true
          children.push(proc)
        }
      })

      const ignoredProcesses = /^(svchost|chrome|msedge|msedgewebview2|Code|conhost|copilotapp)\.exe$/i
      const filteredChildren = children.filter(function(proc) {
        return !ignoredProcesses.test(proc.COMMAND)
      })

      callback(null, filteredChildren)
    })
  ).on('error', callback)
}

function normalizeHeader(str) {
  if (process.platform !== 'win32') {
    return str
  }

  switch (str) {
    case 'Name':
      return 'COMMAND'
    case 'ParentProcessId':
      return 'PPID'
    case 'ProcessId':
      return 'PID'
    case 'Status':
      return 'STAT'
    default:
      throw new Error('Unknown process listing header: ' + str)
  }
}