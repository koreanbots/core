import RequestHandler from '@utils/RequestHandler'
import ResponseWrapper from '@utils/ResponseWrapper'
import { get } from '@utils/Query'
import { DiscordBot } from '@utils/DiscordBot'

const BotSubmits = RequestHandler().get(async (req, res) => {
	const bot = await get.BotAuthorization(req.headers.authorization)
	if (bot !== DiscordBot.user.id) return ResponseWrapper(res, { code: 403 })
	const userId = req.query.userId
	if (userId) {
		if (Array.isArray(userId)) {
			return ResponseWrapper(res, { code: 400, message: 'userId must be a single value' })
		}
		const submits = await get.botSubmitListByUser(userId)
		return ResponseWrapper(res, { code: 200, data: submits })
	} else {
		const submits = await get.botSubmitList()
		return ResponseWrapper(res, { code: 200, data: submits })
	}
})

export default BotSubmits
