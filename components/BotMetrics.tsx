import { useEffect, useState } from 'react'

import { BotMetrics as Metrics, ResponseProps } from '@types'
import { BotMetricRanges, sumByPeriod } from '@utils/BotMetrics'
import Fetch from '@utils/Fetch'
import Message from '@components/Message'
import MetricChart from '@components/MetricChart'
import Segment from '@components/Segment'

const rangeText = { 30: '30일', 90: '90일', 365: '1년' }

const BotMetrics: React.FC<BotMetricsProps> = ({ id }) => {
	const [range, setRange] = useState<(typeof BotMetricRanges)[number]>(30)
	const [res, setRes] = useState<ResponseProps<Metrics>>(null)

	useEffect(() => {
		let ignore = false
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
	const period = data?.votes.length > 90 ? 7 : 1

	return (
		<>
			<select
				aria-label='기간'
				value={range}
				onChange={(e) => setRange(Number(e.target.value) as typeof range)}
				className='form-select mb-5 rounded border-gray-300 bg-little-white text-black dark:border-transparent dark:bg-discord-black dark:text-white'
			>
				{BotMetricRanges.map((el) => (
					<option key={el} value={el}>
						최근 {rangeText[el]}
					</option>
				))}
			</select>
			{res && !data && (
				<Message type='error'>{res.message ?? '통계를 불러오지 못했습니다.'}</Message>
			)}
			{data && (
				<>
					<h2 className='mb-2 text-2xl font-bold'>하트 수</h2>
					<Segment className='mb-8'>
						<MetricChart points={sumByPeriod(data.votes, period)} type='bar' unit='개' />
					</Segment>
					<h2 className='mb-2 text-2xl font-bold'>서버 수</h2>
					<Segment className='mb-8'>
						<MetricChart points={data.servers} type='line' unit='개' />
					</Segment>
					<h2 className='mb-2 text-2xl font-bold'>초대 버튼 클릭 수</h2>
					<Segment className='mb-8'>
						<MetricChart points={sumByPeriod(data.invites, period)} type='bar' unit='회' />
					</Segment>
				</>
			)}
		</>
	)
}

interface BotMetricsProps {
	id: string
}

export default BotMetrics
