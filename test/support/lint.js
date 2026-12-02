'use strict'

var fs = require('fs')
var path = require('path')
var spawnSync = require('child_process').spawnSync

var root = path.resolve(__dirname, '..', '..')
var includeRoots = [
  path.join(root, 'lib'),
  path.join(root, 'test'),
  path.join(root, 'runner.js')
]

function collectJsFiles (entryPath, files) {
  var stat = fs.statSync(entryPath)

  if (stat.isDirectory()) {
    fs.readdirSync(entryPath).forEach(function (name) {
      collectJsFiles(path.join(entryPath, name), files)
    })
    return files
  }

  if (/\.js$/.test(entryPath)) {
    files.push(entryPath)
  }

  return files
}

function checkFileSyntax (filePath) {
  var result = spawnSync(process.execPath, ['--check', filePath], { stdio: 'pipe' })
  if (result.status !== 0) {
    process.stderr.write(result.stderr ? result.stderr.toString() : 'Syntax check failed: ' + filePath + '\n')
    return false
  }
  return true
}

var jsFiles = []
includeRoots.forEach(function (entry) {
  if (fs.existsSync(entry)) {
    collectJsFiles(entry, jsFiles)
  }
})

var ok = true
jsFiles.forEach(function (filePath) {
  ok = checkFileSyntax(filePath) && ok
})

if (ok) {
  console.log('lint: syntax checks passed for ' + jsFiles.length + ' files')
  process.exit(0)
}

process.exit(1)
