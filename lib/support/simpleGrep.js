'use strict'

var fs = require('fs')

module.exports = function simpleGrep (search, file, cb) {
  fs.readFile(file, 'utf8', function (err, data) {
    if (err) {
      return cb([])
    }

    var matcher = null
    var results = []

    if (search instanceof RegExp) {
      matcher = new RegExp(search.source, search.flags.replace(/g/g, ''))
    }

    data.split(/\r?\n/).forEach(function (line, index) {
      var match = false

      if (matcher) {
        match = matcher.test(line)
      } else {
        match = line.indexOf(String(search)) !== -1
      }

      if (match) {
        results.push({ line_number: index + 1, line: line })
      }
    })

    if (results.length > 0) {
      cb([{ file: file, results: results }])
    } else {
      cb([])
    }
  })
}
