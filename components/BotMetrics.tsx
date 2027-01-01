import { useEffect, useState } from 'react'
import Link from 'next/link'

import { BotMetricPoint, BotMetrics as Metrics, ResponseProps } from '@types'
import { BotMetricRanges, sumByPeriod } from '@utils/BotMetrics'
import Fetch from '@utils/Fetch'
import MetricChart from '@components/MetricChart'

const rangeText = { 30: '30일', 90: '90일', 365: '1년' }

const total = (points: BotMetricPoint[]) =>
	points.reduce((sum, el) => sum + (el.value ?? 0), 0).toLocaleString()

/** 기록 사이에 빈 날이 있는지 확인 */
const hasGap = (points: BotMetricPoint[]) => {
	const known = points.map((el, i) => (el.value === null ? -1 : i)).filter((i) => i >= 0)
	return known.length > 0 && known[known.length - 1] - known[0] >= known.length
}

const BotMetrics: React.FC<BotMetricsProps> = ({ id }) => {
	const [range, setRange] = useState<(typeof BotMetricRanges)[number]>(30)
	const [res, setRes] = useState<ResponseProps<Metrics>>(null)

	useEffect(() => {
		let ignore = false
		setRes(null)
		Fetch<Metrics>(`/bots/${id}/metrics?days=${range}`)
			.catch((): ResponseProps<Metrics> => ({ code: 500 }))
			.then((el) => {
				if (!ignore) setRes(el)
			})
		return () => {
			ignore = true
		}
	}, [id, range])

	const data = res?.code === 200 ? res.data : null
	// 1년은 막대가 너무 얇아지므로 일주일씩 묶음
	const period = range === 365 ? 7 : 1
	const lastDay = data?.votes[data.votes.length - 1].day
	const lastServers = data?.servers.filter((el) => el.value !== null).pop()

	return (
		<>
			<div className='mb-6 flex flex-wrap items-center justify-between'>
				<h2 className='text-xl font-bold'>통계</h2>
				<div>
					{BotMetricRanges.map((el) => (
						<button
							key={el}
							type='button'
							aria-pressed={range === el}
							onClick={() => setRange(el)}
							className={`ml-1 rounded-md px-3 py-1 text-sm ${
								range === el
									? 'bg-discord-blurple text-white'
									: 'hover:bg-little-white-hover dark:hover:bg-discord-dark-hover'
							}`}
						>
							{rangeText[el]}
						</button>
					))}
				</div>
			</div>
			{!res ? (
				<p className='py-10 text-center'>불러오는 중...</p>
			) : !data ? (
				<p className='py-10 text-center'>
					{res.message ?? '통계를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.'}
				</p>
			) : (
				<>
					<MetricChart
						title='받은 하트'
						summary={`${total(data.votes)}개`}
						points={sumByPeriod(data.votes, period)}
						period={period}
						lastDay={lastDay}
						type='bar'
						unit='개'
						emptyText='아직 기록이 없습니다.'
					/>
					<MetricChart
						title='서버 수'
						summary={`${lastServers?.value.toLocaleString()}개`}
						points={data.servers}
						lastDay={lastDay}
						type='line'
						unit='개'
						emptyText='이 기간에 봇이 보낸 서버 수가 없습니다.'
						note={hasGap(data.servers) ? '점선은 서버 수를 보내지 않은 기간' : undefined}
					/>
					{data.invites && (
						<>
							{!lastServers && (
								<p className='-mt-6 mb-8 text-sm'>
									<Link href='/developers/docs/SDK' className='text-blue-500 hover:text-blue-400'>
										SDK 또는 API로 서버 수를 보내면
									</Link>{' '}
									추이가 표시됩니다.
								</p>
							)}
							<MetricChart
								title='초대하기 클릭 (봇 관리자에게만 보입니다)'
								summary={`${total(data.invites)}회`}
								points={sumByPeriod(data.invites, period)}
								period={period}
								lastDay={lastDay}
								type='bar'
								unit='회'
								emptyText='아직 기록이 없습니다.'
							/>
						</>
					)}
					<p className='text-xs text-gray-600 dark:text-gray-400'>
						날짜는 매일 오전 9시(한국 시간)에 바뀝니다.
					</p>
				</>
			)}
		</>
	)
}

interface BotMetricsProps {
	id: string
}

export default BotMetrics
