'use strict'

module.exports = function safePipe (source, destination, onError) {
  var handler = typeof onError === 'function' ? onError : function () {}

  source.on('error', handler)
  destination.on('error', handler)

  return source.pipe(destination)
}
