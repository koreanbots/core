import { NextApiRequest } from 'next'

import { get } from '@utils/Query'
import { BotMetricRanges } from '@utils/BotMetrics'
import RequestHandler from '@utils/RequestHandler'
import ResponseWrapper from '@utils/ResponseWrapper'
import { checkUserFlag } from '@utils/Tools'
import { BotMetrics, User } from '@types'

const Metrics = RequestHandler().get(async (req: ApiRequest, res) => {
	const range = Number(req.query.days ?? BotMetricRanges[0])
	if (!BotMetricRanges.some((el) => el === range))
		return ResponseWrapper(res, {
			code: 400,
			message: `days는 ${BotMetricRanges.join(', ')} 중 하나여야 합니다.`,
		})

	const bot = await get.bot.load(req.query.id)
	if (!bot) return ResponseWrapper(res, { code: 404, message: '존재하지 않는 봇입니다.' })

	const userID = await get.Authorization(req.cookies.token)
	const user = userID ? await get.user.load(userID) : null
	const isStaff = !!user && checkUserFlag(user.flags, 'staff')
	const isOwner = !!user && (bot.owners as User[]).some((el) => el.id === user.id)
	if (bot.state === 'blocked' && !isStaff)
		return ResponseWrapper(res, { code: 404, message: '존재하지 않는 봇입니다.' })

	const { invites, ...metrics } = await get.botMetrics(bot.id, range)
	return ResponseWrapper<BotMetrics>(res, {
		code: 200,
		data: isOwner || isStaff ? { ...metrics, invites } : metrics,
	})
})

interface ApiRequest extends NextApiRequest {
	query: {
		id: string
		days?: string
	}
}

export default Metrics
