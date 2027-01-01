import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getJosaPicker } from 'josa'

import { Bot, BotMetrics as Metrics, ResponseProps } from '@types'
import { BotMetricRanges, sumByPeriod } from '@utils/BotMetrics'
import Fetch from '@utils/Fetch'
import { makeBotURL } from '@utils/Tools'
import Message from '@components/Message'
import MetricChart from '@components/MetricChart'
import Segment from '@components/Segment'

const rangeText = { 30: '30일', 90: '90일', 365: '1년' }

const BotMetrics: React.FC<BotMetricsProps> = ({ bot }) => {
	const [range, setRange] = useState<(typeof BotMetricRanges)[number]>(30)
	const [res, setRes] = useState<ResponseProps<Metrics>>(null)

	useEffect(() => {
		let ignore = false
		Fetch<Metrics>(`/bots/${bot.id}/metrics?days=${range}`)
			.catch((): ResponseProps<Metrics> => ({ code: 500 }))
			.then((el) => {
				if (!ignore) setRes(el)
			})
		return () => {
			ignore = true
		}
	}, [bot.id, range])

	const data = res?.code === 200 ? res.data : null
	// 1년은 막대가 너무 얇아지므로 일주일씩 묶음
	const period = data?.votes.length > 90 ? 7 : 1

	return (
		<>
			<Link href={makeBotURL(bot)} className='text-blue-500 hover:opacity-80'>
				<i className='fas fa-arrow-left' /> <strong>{bot.name}</strong>
				{getJosaPicker('로')(bot.name)} 돌아가기
			</Link>
			<div className='mb-8 mt-3 flex flex-wrap items-center justify-between gap-3'>
				<h1 className='text-3xl font-bold'>봇 통계</h1>
				<select
					aria-label='기간'
					value={range}
					onChange={(e) => setRange(Number(e.target.value) as typeof range)}
					className='form-select rounded border-gray-300 bg-little-white text-black dark:border-transparent dark:bg-discord-black dark:text-white'
				>
					{BotMetricRanges.map((el) => (
						<option key={el} value={el}>
							최근 {rangeText[el]}
						</option>
					))}
				</select>
			</div>
			{res && !data && (
				<Message type='error'>{res.message ?? '통계를 불러오지 못했습니다.'}</Message>
			)}
			{data && (
				<>
					<h2 className='mb-2 text-2xl font-bold'>하트 수</h2>
					<Segment className='mb-8'>
						<MetricChart points={data.votes} type='line' unit='개' />
					</Segment>
					<h2 className='mb-2 text-2xl font-bold'>하루에 받은 하트 수</h2>
					<Segment className='mb-8'>
						<MetricChart points={sumByPeriod(data.dailyVotes, period)} type='bar' unit='개' />
					</Segment>
					<h2 className='mb-2 text-2xl font-bold'>서버 수</h2>
					<Segment className='mb-8'>
						<MetricChart points={data.servers} type='line' unit='개' />
					</Segment>
					<h2 className='text-2xl font-bold'>봇 정보 업데이트 횟수</h2>
					<p className='mb-2 text-sm text-gray-500 dark:text-gray-400'>
						봇이 서버 수 등의 정보를 업데이트 하기 위해 API를 호출한 횟수입니다. 자세한 내용은{' '}
						<Link
							href='/developers/docs/엔드포인트/봇#봇-정보-업데이트'
							className='text-blue-500 hover:text-blue-400'
						>
							봇 정보 업데이트 문서
						</Link>
						를 참고해 주세요.
					</p>
					<Segment className='mb-8'>
						<MetricChart points={sumByPeriod(data.statsCalls, period)} type='bar' unit='회' />
					</Segment>
					<h2 className='mb-2 text-2xl font-bold'>초대 버튼 클릭 수</h2>
					<Segment className='mb-8'>
						<MetricChart points={sumByPeriod(data.invites, period)} type='bar' unit='회' />
					</Segment>
					<h2 className='mb-2 text-2xl font-bold'>조회수</h2>
					<Segment className='mb-8'>
						<MetricChart points={sumByPeriod(data.views, period)} type='bar' unit='회' />
					</Segment>
				</>
			)}
		</>
	)
}

interface BotMetricsProps {
	bot: Bot
}

export default BotMetrics
