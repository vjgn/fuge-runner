'use strict'

module.exports = function parseEngineUrl (value) {
  if (!value) {
    return { protocol: null, resource: null, port: null, pathname: null }
  }

  if (/^[A-Za-z]:[\\/]/.test(value) || value[0] === '/' || value.indexOf('\\\\') === 0) {
    return { protocol: 'file', resource: null, port: null, pathname: value }
  }

  try {
    var parsed = new URL(value)
    var protocol = parsed.protocol.replace(':', '')

    return {
      protocol: protocol,
      resource: parsed.hostname || null,
      port: parsed.port || null,
      pathname: parsed.pathname || null
    }
  } catch (err) {
    return { protocol: 'file', resource: null, port: null, pathname: value }
  }
}
