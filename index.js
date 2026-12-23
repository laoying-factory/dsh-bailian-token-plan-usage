/** Host half: a read-only, owner-only endpoint around the local Bailian CLI. */
import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const ROUTE = '/api/bailian-token-plan-usage'
const CLI = 'bl'
const CLI_ARGS = ['usage', 'token-plan', '--output', 'json']
const CLI_TIMEOUT_MS = 20_000
const CLI_MAX_BUFFER = 1024 * 1024
const CONSOLE_SESSION_EXPIRED = /Console session is not logged in or has expired/i
const WINDOW_FIELD = /^per(\d+)(Hour|Day|Week|Month)(Percentage|ResetTime)$/
const UNIT_WEIGHT = { Hour: 1, Day: 24, Week: 168, Month: 720 }

/** The Web server owns the fixed `/api` route table. */
export const inject = ['webServer']

/**
 * Register the fixed usage route. The route reads local CLI output only.
 * @param ctx - Host context carrying the web server.
 */
export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE,
    auth: 'required',
    handler: async (request, response, peer) => {
      if (peer?.principal.kind !== 'owner') {
        sendJson(response, 403, { error: { message: 'owner access required' } })
        return
      }
      if (request.method !== 'GET') {
        response.setHeader('allow', 'GET')
        sendJson(response, 405, { error: { message: 'method not allowed' } })
        return
      }
      try {
        sendJson(response, 200, await readUsage())
      } catch (error) {
        sendJson(response, 502, { error: { message: errorMessage(error) } })
      }
    },
  }), 'token-plan-usage: GET route')
}

/**
 * Windows npm installs CLI shims as `.cmd` files, which child_process.execFile
 * cannot start directly. Run the shim through the system command interpreter
 * while keeping the same argument list for every platform.
 */
function resolveCliInvocation() {
  if (process.platform !== 'win32') return { command: CLI, args: CLI_ARGS }
  const env = process.env
  const dirs = (env.PATH ?? env.Path ?? '')
    .split(';')
    .map(dir => dir.trim().replace(/^"|"$/g, ''))
    .filter(Boolean)
  if (env.APPDATA) dirs.push(join(env.APPDATA, 'npm'))
  const shim = dirs
    .flatMap(dir => ['bl.cmd', 'bl.exe'].map(name => join(dir, name)))
    .find(candidate => existsSync(candidate))
  return {
    command: env.ComSpec ?? env.COMSPEC ?? 'cmd.exe',
    args: ['/d', '/s', '/c', shim ?? CLI, ...CLI_ARGS],
  }
}

/**
 * Run `bl usage token-plan --output json` and turn the normalized CLI fields
 * into the quota windows presented by the Client.
 *
 * When the Console session has expired, the CLI records the rejected token
 * and asks for the command to be run again so it can renew the Console Token
 * before sending the next request. Retry once here so that a background poll
 * does not surface that transient error in the widget.
 */
async function readUsage() {
  try {
    return await readUsageOnce()
  } catch (error) {
    if (!CONSOLE_SESSION_EXPIRED.test(errorMessage(error))) throw error
    return readUsageOnce()
  }
}

function readUsageOnce() {
  return new Promise((resolve, reject) => {
    const invocation = resolveCliInvocation()
    execFile(invocation.command, invocation.args, {
      encoding: 'utf8',
      timeout: CLI_TIMEOUT_MS,
      maxBuffer: CLI_MAX_BUFFER,
      windowsHide: true,
    }, (error, stdout, stderr) => {
      if (error) {
        const cliMessage = cliErrorMessage(parseJson(stdout)) ?? cliErrorMessage(parseJson(stderr))
        if (cliMessage !== undefined) {
          reject(new Error(cliMessage))
          return
        }
        if (error.killed || error.signal) {
          reject(new Error('读取 Token Plan 用量超时'))
          return
        }
        const detail = compact(stderr) || compact(stdout) || compact(error.message)
        reject(new Error(detail === '' ? '执行 bl 失败' : `执行 bl 失败：${detail}`))
        return
      }
      try {
        resolve(normalizeUsageOutput(stdout))
      } catch (failure) {
        reject(failure)
      }
    })
  })
}

/**
 * @param {string} stdout - command stdout.
 * @returns normalized account-wide usage snapshot.
 */
function normalizeUsageOutput(stdout) {
  const payload = parseJson(stdout)
  if (payload === undefined) throw new Error('bl 返回了无法解析的数据')
  const cliMessage = cliErrorMessage(payload)
  if (cliMessage !== undefined) throw new Error(cliMessage)
  const data = unwrapUsage(payload)
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('bl 返回了无法识别的用量数据')
  }
  const windows = extractWindows(data)
  const hasQuotaData = data.hasQuotaData === true || windows.some(window => window.percentage !== undefined)
  return {
    fetchedAt: new Date().toISOString(),
    hasQuotaData,
    windows,
  }
}

/** Accept the direct object and the common data/result envelopes. */
function unwrapUsage(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return value
  if (Object.keys(value).some(key => WINDOW_FIELD.test(key))) return value
  for (const key of ['data', 'result']) {
    const nested = value[key]
    if (nested === null || typeof nested !== 'object' || Array.isArray(nested)) continue
    const unwrapped = unwrapUsage(nested)
    if (unwrapped !== null && typeof unwrapped === 'object' && Object.keys(unwrapped).some(field => WINDOW_FIELD.test(field))) {
      return {
        ...unwrapped,
        ...(typeof value.hasQuotaData === 'boolean' ? { hasQuotaData: value.hasQuotaData } : {}),
      }
    }
  }
  return value
}

/** Collect `per<N><Unit>Percentage` and `per<N><Unit>ResetTime` pairs. */
function extractWindows(data) {
  const windows = new Map()
  for (const [field, raw] of Object.entries(data)) {
    const match = WINDOW_FIELD.exec(field)
    if (match === null) continue
    const count = Number(match[1])
    const unit = match[2]
    const part = match[3]
    if (!Number.isFinite(count)) continue
    const value = part === 'Percentage' ? finiteNumber(raw) : toResetTime(raw)
    if (value === undefined) continue
    const key = `per${count}${unit}`
    const window = windows.get(key) ?? { key, count, unit }
    if (part === 'Percentage') window.percentage = value
    else window.resetTime = value
    windows.set(key, window)
  }
  return [...windows.values()]
    .sort((left, right) => left.count * UNIT_WEIGHT[left.unit] - right.count * UNIT_WEIGHT[right.unit])
    .map(finalizeWindow)
}

/** Expose both the CLI ratio and the displayed used/remaining/limit percentages. */
function finalizeWindow(window) {
  const result = { key: window.key, count: window.count, unit: window.unit }
  if (window.percentage !== undefined) {
    const used = window.percentage * 100
    result.percentage = window.percentage
    result.usedPercent = roundPercent(used)
    result.remainingPercent = roundPercent(Math.max(0, 100 - used))
    result.limitPercent = 100
  }
  if (window.resetTime !== undefined) result.resetTime = window.resetTime
  return result
}

function parseJson(text) {
  if (typeof text !== 'string') return undefined
  const trimmed = text.trim()
  if (trimmed === '') return undefined
  try {
    return JSON.parse(trimmed)
  } catch {
    const start = trimmed.indexOf('{')
    const end = trimmed.lastIndexOf('}')
    if (start < 0 || end <= start) return undefined
    try {
      return JSON.parse(trimmed.slice(start, end + 1))
    } catch {
      return undefined
    }
  }
}

function cliErrorMessage(payload) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) return undefined
  const error = payload.error
  if (typeof error === 'string' && error.trim() !== '') return error.trim()
  if (error !== null && typeof error === 'object' && typeof error.message === 'string' && error.message.trim() !== '') {
    return error.message.trim()
  }
  return undefined
}

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

function toResetTime(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Date.parse(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return undefined
}

function roundPercent(value) {
  return Math.round(value * 100) / 100
}

function compact(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, 300)
}

function errorMessage(error) {
  return compact(error instanceof Error ? error.message : String(error)) || '读取 Token Plan 用量失败'
}

function sendJson(response, status, payload) {
  response.statusCode = status
  response.setHeader('content-type', 'application/json; charset=utf-8')
  response.setHeader('cache-control', 'no-store')
  response.end(JSON.stringify(payload))
}
