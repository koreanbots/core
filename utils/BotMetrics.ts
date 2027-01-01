import type { BotMetricPoint, MetrixData } from '@types'

export const BotMetricRanges = [30, 90, 365] as const

const DAY = 24 * 60 * 60 * 1000

/** 날짜를 UTC 기준 YYYYMMDD로 변환 */
export function toMetricDay(
	/** 변환할 날짜 */
	date: Date
): string {
	return date.toISOString().slice(0, 10).replace(/-/g, '')
}

/** 최근 날짜 목록을 오래된 순으로 반환 */
export function getMetricDays(
	/** 오늘을 포함한 일수 */
	days: number,
	/** 기준 시각 */
	now = new Date()
): string[] {
	return Array.from({ length: days }, (_, i) =>
		toMetricDay(new Date(now.getTime() - (days - 1 - i) * DAY))
	)
}

/** 하루 동안 발생한 집계 데이터를 날짜별로 채움 */
export function fillDailyCounts(
	/** DB에 저장된 집계 기록 */
	records: MetrixData[],
	/** 채울 날짜 목록 (YYYYMMDD) */
	days: string[],
	/** 전체 기간 중 첫 기록 날짜. 이전 날짜는 null, 이후의 빈 날짜는 0으로 채움 */
	firstDay: string | null,
	/** 합산할 필드 */
	key: 'count' | 'increasement' = 'count'
): BotMetricPoint[] {
	const sums = new Map<string, number>()
	for (const record of records)
		sums.set(record.day, (sums.get(record.day) ?? 0) + (record[key] ?? 0))
	return days.map((day) => ({
		day,
		value: firstDay && day >= firstDay ? (sums.get(day) ?? 0) : null,
	}))
}

/** 봇이 보고한 마지막 값을 날짜별로 채움 */
export function fillDailyValues(
	/** DB에 저장된 보고 기록 */
	records: MetrixData[],
	/** 채울 날짜 목록 (YYYYMMDD). 보고가 없는 날짜는 null로 채움 */
	days: string[]
): BotMetricPoint[] {
	const last = new Map<string, number>()
	for (const record of records) last.set(record.day, record.count)
	return days.map((day) => ({ day, value: last.get(day) ?? null }))
}

/** 마지막으로 기록된 값을 이어서 날짜별로 채움 */
export function fillDailyTotals(
	/** DB에 저장된 집계 기록 */
	records: MetrixData[],
	/** 채울 날짜 목록 (YYYYMMDD) */
	days: string[],
	/** 첫 날짜 직전에 기록된 값. 없으면 첫 기록 전까지 null로 채움 */
	initial: number | null
): BotMetricPoint[] {
	let value = initial
	return fillDailyValues(records, days).map((point) => {
		value = point.value ?? value
		return { day: point.day, value }
	})
}

/** 검색 로봇이나 링크 미리보기의 방문인지 확인 */
export function isCrawler(
	/** 요청의 User-Agent 헤더. 없으면 로봇으로 간주 */
	userAgent?: string
): boolean {
	return (
		!userAgent ||
		/bot|crawl|spider|slurp|facebookexternalhit|kakaotalk-scrap|whatsapp|preview|headless|lighthouse|curl|wget|python|axios|node-fetch|go-http|java\//i.test(
			userAgent
		)
	)
}

/** 최근 날짜부터 일정 기간씩 묶어 합계를 계산 */
export function sumByPeriod(
	/** 날짜별 값 (오래된 순) */
	points: BotMetricPoint[],
	/** 한 묶음의 일수 */
	size: number
): BotMetricPoint[] {
	if (size <= 1) return points
	const result: BotMetricPoint[] = []
	for (let end = points.length; end > 0; end -= size) {
		const chunk = points.slice(Math.max(0, end - size), end)
		const known = chunk.filter((el) => el.value !== null)
		result.unshift({
			day: chunk[0].day,
			endDay: chunk[chunk.length - 1].day,
			value: known.length ? known.reduce((sum, el) => sum + el.value, 0) : null,
		})
	}
	return result
}

/** y축 눈금 값을 계산 */
export function getAxisTicks(
	/** 데이터의 최솟값 */
	min: number,
	/** 데이터의 최댓값 */
	max: number,
	/** 목표 눈금 간격 수 */
	count = 4
): number[] {
	const rough = Math.max(1, (max - min) / count)
	const base = 10 ** Math.floor(Math.log10(rough))
	const step = [1, 2, 5, 10].map((el) => el * base).find((el) => el >= rough)
	const start = Math.floor(min / step) * step
	const ticks = [start]
	while (ticks[ticks.length - 1] < max || ticks.length < 2)
		ticks.push(ticks[ticks.length - 1] + step)
	return ticks
}
