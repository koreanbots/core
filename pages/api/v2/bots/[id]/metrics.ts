import { NextApiRequest } from 'next'

import { get } from '@utils/Query'
import { BotMetricRanges } from '@utils/BotMetrics'
import RequestHandler from '@utils/RequestHandler'
import ResponseWrapper from '@utils/ResponseWrapper'
import { checkUserFlag } from '@utils/Tools'
import { BotMetrics, User } from '@types'

const Metrics = RequestHandler().get(async (req: ApiRequest, res) => {
	const userID = await get.Authorization(req.cookies.token)
	if (!userID) return ResponseWrapper(res, { code: 401 })
	const user = await get.user.load(userID)
	if (!user) return ResponseWrapper(res, { code: 401 })
	const bot = await get.bot.load(req.query.id)
	if (!bot) return ResponseWrapper(res, { code: 404, message: '존재하지 않는 봇입니다.' })
	if (
		!(bot.owners as User[]).some((el) => el.id === user.id) &&
		!checkUserFlag(user.flags, 'staff')
	)
		return ResponseWrapper(res, { code: 403 })

	const range = Number(req.query.days ?? BotMetricRanges[0])
	if (!BotMetricRanges.some((el) => el === range))
		return ResponseWrapper(res, {
			code: 400,
			message: `days는 ${BotMetricRanges.join(', ')} 중 하나여야 합니다.`,
		})

	return ResponseWrapper<BotMetrics>(res, {
		code: 200,
		data: await get.botMetrics(bot.id, range),
	})
})

interface ApiRequest extends NextApiRequest {
	query: {
		id: string
		days?: string
	}
}

export default Metrics
