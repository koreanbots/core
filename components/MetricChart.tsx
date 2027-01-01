import { PointerEvent, useState } from 'react'

import { BotMetricPoint } from '@types'
import { getAxisTicks } from '@utils/BotMetrics'

const WIDTH = 1000
const HEIGHT = 240

const formatDay = (day: string) => `${Number(day.slice(4, 6))}월 ${Number(day.slice(6, 8))}일`
const formatFullDay = (day: string) => `${day.slice(0, 4)}년 ${formatDay(day)}`

const MetricChart: React.FC<MetricChartProps> = ({ points, type, unit }) => {
	const [active, setActive] = useState<number>(null)
	const known = points.map((_, i) => i).filter((i) => points[i].value !== null)
	if (known.length === 0) return <p className='py-16 text-center'>기록이 없습니다.</p>

	const values = known.map((i) => points[i].value)
	const ticks = getAxisTicks(type === 'bar' ? 0 : Math.min(...values), Math.max(...values))
	const min = ticks[0]
	const max = ticks[ticks.length - 1]
	const step = WIDTH / points.length
	const x = (i: number) => (i + 0.5) * step
	const y = (value: number) => HEIGHT - ((value - min) / (max - min)) * HEIGHT
	const format = (value: number) => `${value.toLocaleString()}${unit}`
	const labelCount = Math.min(5, points.length)
	const dayLabels = Array.from({ length: labelCount }, (_, i) =>
		Math.round((i * (points.length - 1)) / (labelCount - 1 || 1))
	)
	const point = active === null ? null : points[active]

	const onPointer = (e: PointerEvent<HTMLDivElement>) => {
		const rect = e.currentTarget.getBoundingClientRect()
		const index = Math.floor(((e.clientX - rect.left) / rect.width) * points.length)
		setActive(Math.min(points.length - 1, Math.max(0, index)))
	}

	return (
		<div className='flex pt-3 text-xs text-gray-500 dark:text-gray-400'>
			<div className='relative mr-2 text-right'>
				{/* 가장 긴 눈금 글자만큼 너비를 확보함 */}
				{ticks.map((tick) => (
					<div key={tick} className='invisible h-0'>
						{format(tick)}
					</div>
				))}
				{ticks.map((tick) => (
					<span
						key={tick}
						className='absolute right-0 -translate-y-1/2 whitespace-nowrap'
						style={{ top: y(tick) }}
					>
						{format(tick)}
					</span>
				))}
			</div>
			<div className='min-w-0 flex-1'>
				<div
					className='relative'
					style={{ height: HEIGHT, touchAction: 'pan-y' }}
					onPointerMove={onPointer}
					onPointerDown={onPointer}
					onPointerLeave={() => setActive(null)}
				>
					<svg
						viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
						preserveAspectRatio='none'
						className='absolute inset-0 h-full w-full overflow-visible text-discord-blurple'
						aria-hidden='true'
					>
						{ticks.map((tick) => (
							<line
								key={tick}
								x1={0}
								x2={WIDTH}
								y1={y(tick)}
								y2={y(tick)}
								className='stroke-gray-300 dark:stroke-gray-700'
								vectorEffect='non-scaling-stroke'
							/>
						))}
						{type === 'bar'
							? known.map((i) => (
									<rect
										key={i}
										x={x(i) - step * 0.35}
										width={step * 0.7}
										y={y(points[i].value)}
										height={HEIGHT - y(points[i].value)}
										fill='currentColor'
									/>
								))
							: known.slice(1).map((to, n) => (
									<line
										key={to}
										x1={x(known[n])}
										y1={y(points[known[n]].value)}
										x2={x(to)}
										y2={y(points[to].value)}
										stroke='currentColor'
										strokeWidth={2}
										strokeLinecap='round'
										// 서버 수를 보내지 않은 기간은 점선으로 이음
										strokeDasharray={to - known[n] > 1 ? '2 6' : undefined}
										vectorEffect='non-scaling-stroke'
									/>
								))}
					</svg>
					{type === 'line' &&
						known
							.filter((i) => i === active || known.length === 1)
							.map((i) => (
								<span
									key={i}
									className='absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-discord-blurple'
									style={{ left: `${(x(i) / WIDTH) * 100}%`, top: y(points[i].value) }}
								/>
							))}
					{point && (
						<div
							className={`pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded bg-discord-black px-3 py-2 text-white dark:bg-very-black ${
								active < points.length / 2 ? 'ml-3' : '-ml-3 -translate-x-full'
							}`}
							style={{ left: `${(x(active) / WIDTH) * 100}%` }}
						>
							<p>
								{formatFullDay(point.day)}
								{point.endDay && ` ~ ${formatDay(point.endDay)}`}
							</p>
							<p className='text-sm font-bold'>
								{point.value === null ? '기록 없음' : format(point.value)}
							</p>
						</div>
					)}
				</div>
				<div className='mt-2 flex justify-between'>
					{dayLabels.map((i, n) => (
						<span key={i} className={n % 2 ? 'hidden sm:inline' : ''}>
							{formatDay(points[i].day)}
						</span>
					))}
				</div>
				<table className='sr-only'>
					<tbody>
						{known.map((i) => (
							<tr key={i}>
								<th>{formatFullDay(points[i].day)}</th>
								<td>{format(points[i].value)}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	)
}

interface MetricChartProps {
	points: BotMetricPoint[]
	type: 'bar' | 'line'
	unit: string
}

export default MetricChart
