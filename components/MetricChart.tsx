import { PointerEvent, useState } from 'react'

import { BotMetricPoint } from '@types'

const WIDTH = 600
const HEIGHT = 140
const TOP = 8

const formatDay = (day: string) => `${day.slice(0, 4)}.${day.slice(4, 6)}.${day.slice(6, 8)}`

const MetricChart: React.FC<MetricChartProps> = ({
	title,
	summary,
	points,
	type,
	unit,
	period = 1,
	lastDay,
	emptyText,
	note,
}) => {
	const [active, setActive] = useState<number>(null)
	const known = points.filter((el) => el.value !== null)
	const max = Math.max(...known.map((el) => el.value))
	const min = type === 'bar' ? 0 : Math.min(...known.map((el) => el.value))
	const step = WIDTH / points.length
	const x = (i: number) => (i + 0.5) * step
	const y = (value: number) =>
		max === min
			? type === 'bar'
				? HEIGHT
				: HEIGHT / 2
			: HEIGHT - (type === 'bar' ? 0 : TOP) - ((value - min) / (max - min)) * (HEIGHT - TOP * 2)

	const label = (point: BotMetricPoint) =>
		`${formatDay(point.day)}${period > 1 ? `부터 ${period}일` : ''}: ${
			point.value === null ? '기록 없음' : `${point.value.toLocaleString()}${unit}`
		}`

	const onPointer = (e: PointerEvent<SVGSVGElement>) => {
		const rect = e.currentTarget.getBoundingClientRect()
		const index = Math.floor(((e.clientX - rect.left) / rect.width) * points.length)
		setActive(Math.min(points.length - 1, Math.max(0, index)))
	}

	const indexes = points.map((_, i) => i).filter((i) => points[i].value !== null)
	const segments = indexes.slice(1).map((i, n) => ({ from: indexes[n], to: i }))

	return (
		<section className='mb-8'>
			<h3 className='text-sm text-gray-600 dark:text-gray-400'>{title}</h3>
			{known.length === 0 ? (
				<p className='py-6 text-gray-600 dark:text-gray-400'>{emptyText}</p>
			) : (
				<>
					<div className='flex flex-wrap items-end justify-between'>
						<strong className='text-2xl'>{summary}</strong>
						<span className='text-sm text-gray-600 dark:text-gray-400'>
							{active !== null && points[active]
								? label(points[active])
								: type === 'bar'
									? `최대 ${max.toLocaleString()}${unit}`
									: `${min.toLocaleString()} ~ ${max.toLocaleString()}${unit}`}
						</span>
					</div>
					<svg
						viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
						preserveAspectRatio='none'
						role='img'
						aria-label={`${title}, ${summary}`}
						className='mt-2 h-36 w-full border-b border-gray-300 text-koreanbots-blue dark:border-gray-600 dark:text-blue-400'
						style={{ touchAction: 'pan-y' }}
						onPointerMove={onPointer}
						onPointerDown={onPointer}
						onPointerLeave={() => setActive(null)}
					>
						{active !== null && (
							<rect
								x={active * step}
								width={step}
								height={HEIGHT}
								className='fill-gray-400'
								opacity={0.25}
							/>
						)}
						{type === 'bar'
							? points.map(
									(el, i) =>
										el.value > 0 && (
											<rect
												key={el.day}
												x={i * step + step * 0.1}
												width={step * 0.8}
												y={y(el.value)}
												height={HEIGHT - y(el.value)}
												fill='currentColor'
											/>
										)
								)
							: segments.map(({ from, to }) => (
									<line
										key={to}
										x1={x(from)}
										y1={y(points[from].value)}
										x2={x(to)}
										y2={y(points[to].value)}
										stroke='currentColor'
										strokeWidth={2}
										strokeLinecap='round'
										strokeDasharray={to - from > 1 ? '2 5' : undefined}
										opacity={to - from > 1 ? 0.6 : 1}
										vectorEffect='non-scaling-stroke'
									/>
								))}
						{/* 길이가 0인 선은 가로로 늘어나도 원 모양을 유지함 */}
						{type === 'line' &&
							indexes
								.filter((i) => i === active || indexes.length === 1)
								.map((i) => (
									<line
										key={i}
										x1={x(i)}
										x2={x(i)}
										y1={y(points[i].value)}
										y2={y(points[i].value)}
										stroke='currentColor'
										strokeWidth={8}
										strokeLinecap='round'
										vectorEffect='non-scaling-stroke'
									/>
								))}
					</svg>
					<div className='mt-1 flex justify-between text-xs text-gray-600 dark:text-gray-400'>
						<span>{formatDay(points[0].day)}</span>
						<span>{note}</span>
						<span>{formatDay(lastDay)}</span>
					</div>
					<details className='mt-1 text-xs text-gray-600 dark:text-gray-400'>
						<summary className='cursor-pointer'>표로 보기</summary>
						<ul className='max-h-48 mt-1 overflow-y-auto'>
							{[...points].reverse().map((el) => (
								<li key={el.day}>{label(el)}</li>
							))}
						</ul>
					</details>
				</>
			)}
		</section>
	)
}

interface MetricChartProps {
	title: string
	summary: string
	points: BotMetricPoint[]
	type: 'bar' | 'line'
	unit: string
	/** 점 하나가 나타내는 일수 */
	period?: number
	/** 기간의 마지막 날 (묶음의 day는 첫 날이므로 따로 받음) */
	lastDay: string
	emptyText: string
	note?: string
}

export default MetricChart
