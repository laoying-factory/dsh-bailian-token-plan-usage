window.__ModuleLoader__.load({
  id: 'dsh-bailian-token-plan-usage',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const PACKAGE_NAME = 'dsh-bailian-token-plan-usage'
    const NS = PACKAGE_NAME
    const LEGACY_TAB_KIND = `${PACKAGE_NAME}:token-plan-usage`
    const ROUTE = '/api/bailian-token-plan-usage'
    const STORAGE_KEY = `${PACKAGE_NAME}:last-success`
    const POPOVER_ID = 'token-plan-usage-popover'
    const POLL_MS = 30_000
    const DISCOUNT_TICK_MS = 30_000
    const MS_PER_DAY = 24 * 60 * 60 * 1000
    const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000
    const DEEPSEEK_PEAK_HOURS = [[9, 12], [14, 18]]
    const CHINA_STATUTORY_HOLIDAY_RANGES = [
      ['2026-01-01', '2026-01-03'],
      ['2026-02-15', '2026-02-23'],
      ['2026-04-04', '2026-04-06'],
      ['2026-05-01', '2026-05-05'],
      ['2026-06-19', '2026-06-21'],
      ['2026-09-25', '2026-09-27'],
      ['2026-10-01', '2026-10-07'],
      ['2027-01-01', '2027-01-03'],
      ['2027-02-05', '2027-02-13'],
      ['2027-04-03', '2027-04-05'],
      ['2027-05-01', '2027-05-05'],
      ['2027-06-09', '2027-06-09'],
      ['2027-09-15', '2027-09-15'],
      ['2027-10-01', '2027-10-07'],
    ]
    const CHINA_STATUTORY_HOLIDAYS = new Set()
    for (const [start, end] of CHINA_STATUTORY_HOLIDAY_RANGES) {
      const endMs = Date.parse(`${end}T00:00:00Z`)
      for (let ms = Date.parse(`${start}T00:00:00Z`); ms <= endMs; ms += 86400000) {
        CHINA_STATUTORY_HOLIDAYS.add(new Date(ms).toISOString().slice(0, 10))
      }
    }

    const zh = {
      'badge.title': '套餐用量',
      'badge.label': '套餐用量',
      'badge.loading': '读取中…',
      'badge.error': '读取失败',
      'badge.noData': '无数据',
      'badge.staleValue': '上次 {value}',
      'badge.ariaLoading': '套餐用量读取中',
      'badge.ariaError': '套餐用量读取失败，点击查看详情',
      'badge.ariaStale': '套餐用量读取失败，显示上次成功值 {value}。点击查看详情',
      'badge.ariaNoData': '套餐用量暂无数据，点击查看详情',
      'badge.ariaValue': '{window}：已用 {used}，剩余 {remaining}，重置倒计时：{countdown}，平均每天可用 {daily}。点击查看详情',
      'badge.tooltipValue': '{window}：已用 {used} · 剩余 {remaining} · 重置倒计时：{countdown} · 平均每天可用 {daily} · 重置时间 {reset} · 点击查看详情',
      'badge.tooltipError': '读取失败：{message} · 点击查看详情',
      'badge.tooltipStale': '读取失败：{message} · 上次成功值 {used} · 点击查看详情',
      'badge.tooltipLoading': '正在读取套餐用量…',
      'badge.tooltipNoData': '暂无套餐用量数据 · 点击查看详情',
      'discount.active': '空闲时段 5 折（北京时间）',
      'panel.title': '百炼 Token Plan 套餐用量',
      'panel.subtitle': '只读 · 每 {seconds} 秒自动刷新',
      'status.updatedAt': '更新于 {time}',
      'status.updatedAtRefreshing': '更新于 {time} · 正在刷新…',
      'status.loading': '正在读取用量…',
      'status.error': '读取失败：{message}',
      'status.lastSuccess': '上次成功更新：{time}',
      'status.never': '尚未成功读取用量',
      'empty.noData': 'bl usage token-plan --output json 未返回可用的配额用量数据。',
      'window.hourly': '每小时额度',
      'window.daily': '每天额度',
      'window.weekly': '每周额度',
      'window.monthly': '每月额度',
      'window.hour': '每 {count} 小时额度',
      'window.day': '每 {count} 天额度',
      'window.week': '每 {count} 周额度',
      'window.month': '每 {count} 个月额度',
      'quota.used': '已用额度',
      'quota.remaining': '剩余额度',
      'quota.limit': '额度上限',
      'quota.reset': '重置时间',
      'quota.resetCountdown': '距离重置',
      'quota.resetDay': '还有 {days} 天',
      'quota.resetDays': '还有 {days} 天',
      'quota.resetLessThanDay': '不足 1 天',
      'quota.resetImminent': '即将重置',
      'quota.dailyAverage': '平均每天可用',
      'quota.dailyRule': '平均每天可用 = 剩余额度 ÷ 距重置天数；不足 1 天按 1 天计。',
      'quota.notApplicable': '—',
      'footer.source': '数据来源：bl usage token-plan --output json',
      'footer.readOnly': '仅只读展示，不会修改账户。',
    }

    const en = {
      'badge.title': 'Token Plan usage',
      'badge.label': 'Plan usage',
      'badge.loading': 'Loading…',
      'badge.error': 'Read failed',
      'badge.noData': 'No data',
      'badge.staleValue': 'Last {value}',
      'badge.ariaLoading': 'Token Plan usage is loading',
      'badge.ariaError': 'Token Plan usage read failed. Click for details',
      'badge.ariaStale': 'Token Plan usage read failed; showing last successful value {value}. Click for details',
      'badge.ariaNoData': 'No Token Plan usage data. Click for details',
      'badge.ariaValue': '{window}: {used} used, {remaining} remaining, reset countdown: {countdown}, daily average: {daily}. Click for details',
      'badge.tooltipValue': '{window}: {used} used · {remaining} remaining · reset countdown: {countdown} · daily average: {daily} · resets at {reset} · click for details',
      'badge.tooltipError': 'Read failed: {message} · click for details',
      'badge.tooltipStale': 'Read failed: {message} · last successful value {used} · click for details',
      'badge.tooltipLoading': 'Reading plan usage…',
      'badge.tooltipNoData': 'No plan usage data · click for details',
      'discount.active': 'Off-peak 50% off (Beijing time)',
      'panel.title': 'Bailian Token Plan usage',
      'panel.subtitle': 'Read-only · refreshes every {seconds} seconds',
      'status.updatedAt': 'Updated {time}',
      'status.updatedAtRefreshing': 'Updated {time} · refreshing…',
      'status.loading': 'Reading usage…',
      'status.error': 'Read failed: {message}',
      'status.lastSuccess': 'Last successful update: {time}',
      'status.never': 'No successful read yet',
      'empty.noData': 'No quota usage data was returned by bl usage token-plan --output json.',
      'window.hourly': 'Hourly quota',
      'window.daily': 'Daily quota',
      'window.weekly': 'Weekly quota',
      'window.monthly': 'Monthly quota',
      'window.hour': '{count}-hour quota',
      'window.day': '{count}-day quota',
      'window.week': '{count}-week quota',
      'window.month': '{count}-month quota',
      'quota.used': 'Used quota',
      'quota.remaining': 'Remaining',
      'quota.limit': 'Quota limit',
      'quota.reset': 'Reset time',
      'quota.resetCountdown': 'Reset countdown',
      'quota.resetDay': '{days} day',
      'quota.resetDays': '{days} days',
      'quota.resetLessThanDay': 'under 1 day',
      'quota.resetImminent': 'imminent',
      'quota.dailyAverage': 'Daily average',
      'quota.dailyRule': 'Daily average = remaining quota ÷ days to reset; under 1 day counts as 1 day.',
      'quota.notApplicable': '—',
      'footer.source': 'Source: bl usage token-plan --output json',
      'footer.readOnly': 'Read-only display; your account is not modified.',
    }

    const styles = {
      floatRoot: {
        position: 'fixed', top: 'calc(var(--dsh-frame-top-clearance, 0px) + 84px)', right: 12, zIndex: 65,
        display: 'flex', flexDirection: 'column', alignItems: 'flex-end',
        pointerEvents: 'auto', color: 'var(--dsw-alias-label-primary)',
        fontFamily: 'inherit', fontSize: 12, lineHeight: 1.4,
      },
      pill: {
        display: 'inline-flex', alignItems: 'center', gap: 6, height: 28,
        maxWidth: 'calc(100vw - 24px)', whiteSpace: 'nowrap',
        padding: '0 10px', border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 999,
        background: 'var(--dsw-alias-bg-overlay)', color: 'var(--dsw-alias-label-primary)',
        boxShadow: 'var(--dsw-elevation-prominent, 0 4px 12px rgba(0, 0, 0, 0.12))',
        font: 'inherit', fontSize: 12, lineHeight: 1, cursor: 'pointer',
      },
      pillLabel: { fontWeight: 600 },
      pillValue: { fontVariantNumeric: 'tabular-nums' },
      discountPill: {
        background: '#DCFCE7',
        borderColor: '#B7F5C9', color: '#016630',
        boxShadow: '0 0 0 1px rgba(1, 102, 48, 0.06), 0 4px 16px rgba(1, 102, 48, 0.16)',
      },
      miniTrack: {
        width: 34, height: 4, overflow: 'hidden', borderRadius: 999,
        background: 'var(--dsw-alias-bg-layer-2)',
      },
      miniFill: { display: 'block', height: '100%', borderRadius: 999 },
      errorDot: {
        width: 6, height: 6, borderRadius: '50%',
        background: 'var(--dsw-alias-state-error-primary)',
      },
      popover: {
        position: 'absolute', top: 'calc(100% + 6px)', right: 0, boxSizing: 'border-box',
        width: 252, maxWidth: 'calc(100vw - 24px)', maxHeight: 'min(70vh, 460px)',
        overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, padding: 12,
        border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 12,
        background: 'var(--dsw-alias-bg-overlay)',
        boxShadow: 'var(--dsw-elevation-prominent, 0 8px 24px rgba(0, 0, 0, 0.18))',
        color: 'var(--dsw-alias-label-primary)', textAlign: 'left',
      },
      header: { display: 'flex', flexDirection: 'column', gap: 2 },
      titleRow: { display: 'flex', alignItems: 'center', gap: 6 },
      title: { margin: 0, fontSize: 13, fontWeight: 600, lineHeight: 1.3 },
      subtitle: { color: 'var(--dsw-alias-label-secondary)', fontSize: 11 },
      meta: { color: 'var(--dsw-alias-label-secondary)', fontSize: 11 },
      alert: {
        display: 'flex', flexDirection: 'column', gap: 3, padding: '8px 10px',
        border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 10,
        background: 'var(--dsw-alias-bg-layer-1)',
      },
      alertTitle: {
        color: 'var(--dsw-alias-state-error-primary)', fontSize: 11, wordBreak: 'break-word',
      },
      card: {
        display: 'flex', flexDirection: 'column', gap: 8, padding: 10,
        border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 10,
        background: 'var(--dsw-alias-bg-layer-1)',
      },
      cardHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
      cardTitle: { margin: 0, fontSize: 12, fontWeight: 600 },
      usedBadge: {
        color: 'var(--dsw-alias-label-secondary)', fontSize: 11, fontVariantNumeric: 'tabular-nums',
      },
      progressTrack: {
        height: 5, overflow: 'hidden', borderRadius: 999, background: 'var(--dsw-alias-bg-layer-2)',
      },
      progressFill: { height: '100%', borderRadius: 999 },
      stats: {
        display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6, margin: 0,
      },
      paceStats: {
        display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6, margin: 0,
      },
      stat: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
      statLabel: { color: 'var(--dsw-alias-label-secondary)', fontSize: 11, lineHeight: 1.3 },
      statValue: {
        margin: 0, color: 'var(--dsw-alias-label-primary)', fontSize: 12, fontWeight: 600,
        fontVariantNumeric: 'tabular-nums',
      },
      resetRow: {
        display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8,
        paddingTop: 6, borderTop: '1px solid var(--dsw-alias-border-l1)',
      },
      resetValue: {
        color: 'var(--dsw-alias-label-primary)', fontSize: 11, textAlign: 'right', wordBreak: 'break-word',
      },
      empty: {
        padding: 10, border: '1px dashed var(--dsw-alias-border-l1)', borderRadius: 10,
        color: 'var(--dsw-alias-label-secondary)', fontSize: 11,
      },
      footer: {
        display: 'flex', flexDirection: 'column', gap: 2,
        color: 'var(--dsw-alias-label-secondary)', fontSize: 11, lineHeight: 1.4,
      },
    }

    function UsageIcon({ size = 16, monochrome = false, ...rest }) {
      const primary = monochrome ? 'currentColor' : '#2f7fd6'
      const accent = monochrome ? 'currentColor' : '#c2740c'
      const dot = monochrome ? 'currentColor' : '#1e4f86'
      return h('svg', {
        viewBox: '0 0 36 36', width: size, height: size, fill: 'none', focusable: false,
        'aria-hidden': true, ...rest,
      },
      h('path', {
        d: 'M 9.9 27.1 A 11.5 11.5 0 1 1 26.1 27.1',
        stroke: primary, strokeWidth: 3, strokeLinecap: 'round',
      }),
      h('path', {
        d: 'M 18 19.5 L 23.5 12.5',
        stroke: accent, strokeWidth: 2.6, strokeLinecap: 'round',
      }),
      h('circle', { cx: 18, cy: 19, r: 2.1, fill: dot }))
    }

    function ChevronIcon({ size = 10, open = false }) {
      return h('svg', {
        viewBox: '0 0 12 12', width: size, height: size, fill: 'none', focusable: false,
        'aria-hidden': true,
        style: {
          flex: 'none', color: 'var(--dsw-alias-label-secondary)',
          transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 120ms ease',
        },
      }, h('path', {
        d: 'M 2.5 4.5 L 6 8 L 9.5 4.5',
        stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round',
      }))
    }

    function createUsageStore(snapshot) {
      let state = { snapshot, error: null, loading: false }
      const listeners = new Set()
      return {
        getSnapshot: () => state,
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        set(next) {
          state = next
          for (const listener of [...listeners]) listener()
        },
      }
    }

    function readPersistedSnapshot() {
      try {
        if (typeof localStorage === 'undefined') return null
        const raw = localStorage.getItem(STORAGE_KEY)
        return raw === null ? null : validateSnapshot(JSON.parse(raw))
      } catch {
        return null
      }
    }

    function persistSnapshot(snapshot) {
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
      } catch {
        // Storage can be unavailable or full; the in-memory result remains usable.
      }
    }

    function validateSnapshot(value) {
      if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        throw new Error('服务返回的数据格式无效')
      }
      if (typeof value.fetchedAt !== 'string' || !Array.isArray(value.windows)) {
        throw new Error('服务返回的数据格式无效')
      }
      const windows = value.windows
        .filter(window => window !== null && typeof window === 'object'
          && typeof window.key === 'string' && typeof window.count === 'number' && typeof window.unit === 'string')
        .map(window => {
          const percentage = finiteNumber(window.percentage)
          const usedPercent = finiteNumber(window.usedPercent)
            ?? (percentage === undefined ? undefined : percentage * 100)
          return {
            key: window.key,
            count: window.count,
            unit: window.unit,
            ...(percentage === undefined ? {} : { percentage }),
            ...(usedPercent === undefined ? {} : { usedPercent }),
            ...(usedPercent === undefined ? {} : { remainingPercent: Math.max(0, 100 - usedPercent) }),
            ...(usedPercent === undefined ? {} : { limitPercent: 100 }),
            ...(typeof window.resetTime === 'number' || typeof window.resetTime === 'string'
              ? { resetTime: window.resetTime } : {}),
          }
        })
      return {
        fetchedAt: value.fetchedAt,
        hasQuotaData: value.hasQuotaData === true,
        windows,
      }
    }

    function createUsageController(store) {
      let disposed = false
      let timer = null
      let inFlight = null
      let abort = null

      async function refresh() {
        if (disposed) return
        if (inFlight !== null) return inFlight
        abort = new AbortController()
        store.set({ ...store.getSnapshot(), loading: true })
        inFlight = (async () => {
          try {
            const response = await fetch(ROUTE, {
              method: 'GET',
              headers: { accept: 'application/json' },
              cache: 'no-store',
              signal: abort.signal,
            })
            let payload = null
            try {
              payload = await response.json()
            } catch {
              payload = null
            }
            if (!response.ok) {
              const message = errorFromPayload(payload) ?? `HTTP ${response.status}`
              throw new Error(message)
            }
            const snapshot = validateSnapshot(payload)
            if (disposed) return
            persistSnapshot(snapshot)
            store.set({ snapshot, error: null, loading: false })
          } catch (error) {
            if (disposed) return
            if (error !== null && typeof error === 'object' && error.name === 'AbortError') return
            store.set({ ...store.getSnapshot(), error: messageOf(error), loading: false })
          } finally {
            inFlight = null
            abort = null
          }
        })()
        return inFlight
      }

      function start() {
        if (disposed || timer !== null) return
        void refresh()
        timer = setInterval(() => { void refresh() }, POLL_MS)
      }

      function dispose() {
        disposed = true
        if (timer !== null) {
          clearInterval(timer)
          timer = null
        }
        if (abort !== null) {
          abort.abort()
          abort = null
        }
        inFlight = null
      }

      return { refresh, start, dispose }
    }

    function UsageWidget({ t, store, useDocumentPortal, useMediaQuery }) {
      const state = React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
      const [open, setOpen] = React.useState(false)
      const [hovered, setHovered] = React.useState(false)
      const discount = useDiscountPeriod()
      const narrow = useMediaQuery('(max-width: 767px)')
      const rootRef = React.useRef(null)
      const Portal = useDocumentPortal()

      React.useEffect(() => {
        if (!open) return undefined
        const onPointerDown = (event) => {
          const root = rootRef.current
          if (root === null) return
          if (event.target instanceof Node && root.contains(event.target)) return
          setOpen(false)
        }
        const onKeyDown = (event) => {
          if (event.key === 'Escape') setOpen(false)
        }
        document.addEventListener('pointerdown', onPointerDown, true)
        document.addEventListener('keydown', onKeyDown)
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true)
          document.removeEventListener('keydown', onKeyDown)
        }
      }, [open])

      const snapshot = state.snapshot
      const windows = snapshot?.windows ?? []
      const primary = primaryWindow(windows)
      const now = Date.now()
      const used = windowUsedPercent(primary)
      const remaining = windowRemainingPercent(primary)
      const windowName = primary === undefined ? undefined : windowLabel(primary, t)
      const primaryReset = windowResetInfo(primary, now)
      const countdown = formatResetCountdown(primaryReset, t)
      const dailyAverage = formatDailyAverage(primaryReset, t)
      const updatedAt = snapshot === null ? null : formatDateTime(snapshot.fetchedAt, t)
      const stale = state.error !== null && snapshot !== null

      let valueText
      if (state.error !== null && snapshot === null) valueText = t('badge.error')
      else if (snapshot === null) valueText = t('badge.loading')
      else if (used === undefined) valueText = t('badge.noData')
      else if (stale) valueText = t('badge.staleValue', { value: formatPercent(used) })
      else valueText = formatPercent(used)

      let ariaLabel
      if (state.error !== null) {
        ariaLabel = stale && used !== undefined
          ? t('badge.ariaStale', { value: formatPercent(used) })
          : t('badge.ariaError')
      } else if (snapshot === null) ariaLabel = t('badge.ariaLoading')
      else if (used === undefined || windowName === undefined) ariaLabel = t('badge.ariaNoData')
      else {
        ariaLabel = t('badge.ariaValue', {
          window: windowName, used: formatPercent(used), remaining: formatPercent(remaining),
          countdown, daily: dailyAverage,
        })
      }

      let tooltip
      if (state.error !== null) {
        tooltip = stale && used !== undefined
          ? t('badge.tooltipStale', { message: state.error, used: formatPercent(used) })
          : t('badge.tooltipError', { message: state.error })
      } else if (snapshot === null) tooltip = t('badge.tooltipLoading')
      else if (primary !== undefined && used !== undefined && windowName !== undefined) {
        tooltip = t('badge.tooltipValue', {
          window: windowName,
          used: formatPercent(used),
          remaining: formatPercent(remaining),
          countdown,
          daily: dailyAverage,
          reset: formatDateTime(primary.resetTime, t),
        })
      } else tooltip = t('badge.tooltipNoData')
      if (discount) {
        tooltip = `${tooltip} · ${t('discount.active')}`
        ariaLabel = `${ariaLabel} · ${t('discount.active')}`
      }

      let status = null
      if (state.error !== null) {
        status = h('div', { role: 'alert', style: styles.alert, 'data-token-plan-error': '' },
          h('div', { style: styles.alertTitle }, t('status.error', { message: state.error })),
          h('div', { style: styles.meta }, snapshot === null
            ? t('status.never')
            : t('status.lastSuccess', { time: updatedAt })))
      } else if (snapshot === null) {
        status = h('div', { style: styles.meta, role: 'status' }, t('status.loading'))
      } else {
        status = h('div', { style: styles.meta, role: 'status' },
          t(state.loading ? 'status.updatedAtRefreshing' : 'status.updatedAt', { time: updatedAt }))
      }

      const cards = windows.map((window, index) => renderWindow(window, index, t, now))

      return h(Portal, null,
        h('div', {
          ref: rootRef, style: styles.floatRoot,
          'data-token-plan-usage': '', 'data-token-plan-floating': '',
        },
        h('button', {
          type: 'button', style: {
            ...styles.pill,
            ...(discount ? styles.discountPill : {}),
            ...(hovered
              ? { borderColor: discount ? '#86EFAC' : 'var(--dsw-alias-brand-primary)' } : {}),
            ...(state.error !== null && snapshot === null
              ? { borderColor: 'var(--dsw-alias-state-error-primary)' } : {}),
          },
          'aria-expanded': open,
          'aria-controls': POPOVER_ID,
          'aria-label': ariaLabel,
          title: tooltip,
          onClick: () => setOpen(value => !value),
          onMouseEnter: () => setHovered(true),
          onMouseLeave: () => setHovered(false),
          'data-token-plan-badge': '',
          'data-token-plan-discount': discount ? 'active' : 'inactive',
        },
        h(UsageIcon, { size: 14, monochrome: discount }),
        narrow ? null : h('span', { style: styles.pillLabel }, t('badge.label')),
        h('span', {
          style: {
            ...styles.pillValue,
            ...(discount ? { color: '#016630' } : {}),
            ...(stale && !discount ? { color: 'var(--dsw-alias-label-secondary)' } : {}),
          },
        }, valueText),
        narrow || used === undefined ? null : h('span', { style: styles.miniTrack, 'aria-hidden': true },
          h('span', {
            style: {
              ...styles.miniFill,
              width: `${Math.max(0, Math.min(100, used))}%`,
              background: progressColor(used),
            },
          })),
        state.error === null ? null : h('span', { style: styles.errorDot, 'aria-hidden': true }),
        h(ChevronIcon, { size: 10, open })),
        open ? h('div', {
          id: POPOVER_ID, role: 'region', 'aria-label': t('panel.title'),
          style: styles.popover, 'data-token-plan-popover': '',
        },
        h('div', { style: styles.header },
          h('div', { style: styles.titleRow },
            h(UsageIcon, { size: 16 }),
            h('h2', { style: styles.title }, t('panel.title'))),
          h('div', { style: styles.subtitle }, t('panel.subtitle', { seconds: POLL_MS / 1000 }))),
        status,
        cards.length > 0
          ? cards
          : snapshot === null ? null : h('div', { style: styles.empty }, t('empty.noData')),
        h('div', { style: styles.footer },
          h('div', null, t('footer.source')),
          h('div', null, t('quota.dailyRule')),
          h('div', null, t('footer.readOnly')))) : null))
    }

    function renderWindow(window, index, t, now) {
      const label = windowLabel(window, t)
      const usedPercent = windowUsedPercent(window)
      const remainingPercent = windowRemainingPercent(window)
      const limitPercent = finiteNumber(window.limitPercent)
        ?? (usedPercent === undefined ? undefined : 100)
      const barValue = usedPercent === undefined ? null : Math.max(0, Math.min(100, usedPercent))
      const reset = windowResetInfo(window, now)

      return h('section', {
        key: window.key ?? String(index),
        style: styles.card,
        'aria-label': label,
        'data-token-plan-window': window.key ?? String(index),
      },
      h('div', { style: styles.cardHeader },
        h('h3', { style: styles.cardTitle }, label),
        usedPercent === undefined ? null : h('span', { style: styles.usedBadge }, formatPercent(usedPercent))),
      barValue === null ? null : h('div', {
        role: 'progressbar',
        'aria-label': `${label} ${t('quota.used')}`,
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': Math.round(barValue),
        style: styles.progressTrack,
      }, h('div', {
        style: {
          ...styles.progressFill,
          width: `${barValue}%`,
          background: progressColor(usedPercent),
        },
      })),
      h('dl', { style: styles.stats },
        stat(t('quota.used'), formatPercent(usedPercent), t),
        stat(t('quota.remaining'), formatPercent(remainingPercent), t),
        stat(t('quota.limit'), formatPercent(limitPercent), t)),
      h('dl', { style: styles.paceStats },
        stat(t('quota.resetCountdown'), formatResetCountdown(reset, t), t),
        stat(t('quota.dailyAverage'), formatDailyAverage(reset, t), t)),
      h('div', { style: styles.resetRow },
        h('span', { style: styles.statLabel }, t('quota.reset')),
        h('span', { style: styles.resetValue }, formatDateTime(window.resetTime, t))))
    }

    function primaryWindow(windows) {
      let selected
      let selectedUsed = -Infinity
      for (const window of windows) {
        const used = windowUsedPercent(window)
        if (used !== undefined && used > selectedUsed) {
          selected = window
          selectedUsed = used
        }
      }
      return selected ?? windows[0]
    }

    function windowUsedPercent(window) {
      if (window === undefined) return undefined
      const used = finiteNumber(window.usedPercent)
      if (used !== undefined) return used
      const ratio = finiteNumber(window.percentage)
      return ratio === undefined ? undefined : ratio * 100
    }

    function windowRemainingPercent(window) {
      if (window === undefined) return undefined
      const remaining = finiteNumber(window.remainingPercent)
      if (remaining !== undefined) return remaining
      const used = windowUsedPercent(window)
      return used === undefined ? undefined : Math.max(0, 100 - used)
    }

    /**
     * Round the remaining time up to whole days so the countdown and the
     * denominator of the daily average always match. Under one day uses a
     * one-day denominator; a reached/reset-pending timestamp has no rate.
     */
    function windowResetInfo(window, now) {
      if (window === undefined) return null
      const resetAt = timestampOf(window.resetTime)
      if (resetAt === undefined) return null
      const remainingMs = resetAt - now
      if (remainingMs <= 0) return { phase: 'imminent', days: null, dailyAveragePercent: undefined }
      const days = Math.max(1, Math.ceil(remainingMs / MS_PER_DAY))
      const remaining = windowRemainingPercent(window)
      return {
        phase: remainingMs < MS_PER_DAY ? 'lessThanDay' : 'days',
        days,
        dailyAveragePercent: remaining === undefined ? undefined : remaining / days,
      }
    }

    function formatResetCountdown(info, t) {
      if (info === null) return t('quota.notApplicable')
      if (info.phase === 'imminent') return t('quota.resetImminent')
      if (info.phase === 'lessThanDay') return t('quota.resetLessThanDay')
      return t(info.days === 1 ? 'quota.resetDay' : 'quota.resetDays', { days: info.days })
    }

    function formatDailyAverage(info, t) {
      if (info === null || info.dailyAveragePercent === undefined) return t('quota.notApplicable')
      return formatDailyPercent(info.dailyAveragePercent)
    }

    function formatDailyPercent(value) {
      if (typeof value === 'number' && Number.isFinite(value) && value > 0 && value < 0.05) return '<0.1%'
      return formatPercent(value)
    }

    function timestampOf(value) {
      if (typeof value === 'number' && Number.isFinite(value)) return value
      if (typeof value === 'string' && value.trim() !== '') {
        const parsed = Date.parse(value)
        return Number.isFinite(parsed) ? parsed : undefined
      }
      return undefined
    }

    function stat(label, value, t) {
      return h('div', { style: styles.stat },
        h('dt', { style: styles.statLabel }, label),
        h('dd', { style: styles.statValue }, value ?? t('quota.notApplicable')))
    }

    function progressColor(usedPercent) {
      if (usedPercent >= 100) return 'var(--dsw-alias-state-error-primary)'
      if (usedPercent >= 80) return 'var(--dsw-alias-state-warn-primary)'
      return 'var(--dsw-alias-brand-primary)'
    }

    function windowLabel(window, t) {
      const unit = String(window.unit ?? '').toLowerCase()
      const count = Number(window.count)
      const singular = { hour: 'window.hourly', day: 'window.daily', week: 'window.weekly', month: 'window.monthly' }
      const plural = { hour: 'window.hour', day: 'window.day', week: 'window.week', month: 'window.month' }
      if (!(unit in singular)) return window.key
      if (count === 1) return t(singular[unit])
      return t(plural[unit], { count: Number.isFinite(count) ? count : 1 })
    }

    function finiteNumber(value) {
      return typeof value === 'number' && Number.isFinite(value) ? value : undefined
    }

    function formatPercent(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '—'
      const rounded = Math.round(value * 10) / 10
      return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}%`
    }

    function formatDateTime(value, t) {
      if (value === undefined || value === null || value === '') return t === undefined ? '—' : t('quota.notApplicable')
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return t === undefined ? '—' : t('quota.notApplicable')
      return date.toLocaleString(undefined, {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit',
      })
    }

    // The Qwen3.8 4折 night window (22:00–08:00) is contained in the
    // DeepSeek 5折 off-peak window, so the wider off-peak rule covers both.
    function isDiscountPeriod(now = Date.now()) {
      const beijing = new Date(now + BEIJING_OFFSET_MS)
      const day = beijing.getUTCDay()
      if (day === 0 || day === 6) return true
      if (CHINA_STATUTORY_HOLIDAYS.has(beijing.toISOString().slice(0, 10))) return true
      const minutes = beijing.getUTCHours() * 60 + beijing.getUTCMinutes()
      return !DEEPSEEK_PEAK_HOURS.some(([start, end]) => minutes >= start * 60 && minutes < end * 60)
    }

    function useDiscountPeriod() {
      const [active, setActive] = React.useState(() => isDiscountPeriod())
      React.useEffect(() => {
        const update = () => setActive(isDiscountPeriod())
        update()
        const timer = setInterval(update, DISCOUNT_TICK_MS)
        return () => clearInterval(timer)
      }, [])
      return active
    }

    function errorFromPayload(payload) {
      if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) return undefined
      const error = payload.error
      if (typeof error === 'string' && error.trim() !== '') return error.trim()
      if (error !== null && typeof error === 'object' && typeof error.message === 'string' && error.message.trim() !== '') {
        return error.message.trim()
      }
      return undefined
    }

    function messageOf(error) {
      if (error instanceof Error && error.message.trim() !== '') return error.message
      const text = String(error ?? '').trim()
      return text === '' ? 'Unknown error' : text
    }

    return {
      inject: ['slots', 'locale', 'sidebarRight', 'uiResponsive'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'token-plan-usage: dictionaries')
        const t = ctx.locale.bind(NS)
        const store = createUsageStore(readPersistedSnapshot())
        const controller = createUsageController(store)

        ctx.effect(() => {
          controller.start()
          return () => { controller.dispose() }
        }, 'token-plan-usage: polling')

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'token-plan-usage.floating',
          locale: NS,
          inject: () => ({ store }),
        }, UsageWidget))

        // The earlier version opened a full-height right-sidebar tab. Close any
        // restored occurrence of that tab so the compact floating badge is the
        // only remaining surface.
        ctx.effect(() => {
          let disposed = false
          const timers = new Set()
          const closeLegacyTabs = () => {
            if (disposed) return
            for (const tab of ctx.sidebarRight.openTabs.getSnapshot()) {
              if (tab.kind !== LEGACY_TAB_KIND) continue
              try {
                ctx.sidebarRight.closeIn(tab.sessionId, tab.tabId)
              } catch (error) {
                console.warn('token-plan-usage: could not close the legacy sidebar tab', error)
              }
            }
          }
          const schedule = () => {
            if (disposed) return
            // `closeIn` only acts after the sidebar has adopted the Session
            // store, which follows a `mounted` change. Retry past that render
            // boundary, and again whenever another Session is shown.
            for (const delay of [100, 500]) {
              const timer = setTimeout(() => {
                timers.delete(timer)
                closeLegacyTabs()
              }, delay)
              timers.add(timer)
            }
          }
          const unsubscribeTabs = ctx.sidebarRight.openTabs.subscribe(schedule)
          const unsubscribeMounted = ctx.sidebarRight.mounted.subscribe(schedule)
          schedule()
          return () => {
            disposed = true
            unsubscribeTabs()
            unsubscribeMounted()
            for (const timer of timers) clearTimeout(timer)
            timers.clear()
          }
        }, 'token-plan-usage: legacy sidebar cleanup')
      },
    }
  },
})
