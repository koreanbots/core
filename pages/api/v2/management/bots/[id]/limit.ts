import { NextApiRequest } from 'next'
import { EmbedBuilder } from 'discord.js'

import RequestHandler from '@utils/RequestHandler'
import { get, update } from '@utils/Query'
import ResponseWrapper from '@utils/ResponseWrapper'
import { checkToken } from '@utils/Csrf'
import { checkUserFlag } from '@utils/Tools'
import { ManageBotLimit, ManageBotLimitSchema } from '@utils/Yup'
import { discordLog } from '@utils/DiscordBot'
import { botStatLimits, KoreanbotsEndPoints } from '@utils/Constants'

const BotLimit = RequestHandler().patch(async (req: PatchApiRequest, res) => {
	const user = await get.Authorization(req.cookies.token)
	if (!user) return ResponseWrapper(res, { code: 401 })
	const userinfo = await get.user.load(user)
	if (!checkUserFlag(userinfo?.flags, 'staff')) return ResponseWrapper(res, { code: 403 })
	const bot = await get.bot.load(req.query.id)
	if (!bot) return ResponseWrapper(res, { code: 404, message: '존재하지 않는 봇입니다.' })
	const validated = await ManageBotLimitSchema.validate(req.body, { abortEarly: false })
		.then((el) => el)
		.catch((e) => {
			ResponseWrapper(res, { code: 400, errors: e.errors })
			return null
		})
	if (!validated) return
	const csrfValidated = checkToken(req, res, validated._csrf)
	if (!csrfValidated) return
	const { field, value } = botStatLimits[validated.limit as keyof typeof botStatLimits]
	if (bot[field] >= value)
		return ResponseWrapper(res, { code: 400, message: '이미 해제된 제한입니다.' })
	await update.botStats(
		bot.id,
		field === 'servers' ? value : null,
		field === 'shards' ? value : null
	)
	await discordLog(
		'BOT/LIMIT',
		userinfo.id,
		new EmbedBuilder().setDescription(
			`${bot.name} - <@${bot.id}> ([${bot.id}](${KoreanbotsEndPoints.URL.bot(bot.id)}))`
		),
		null,
		`${field}: ${bot[field] ?? 'none'} → ${value}`
	)
	return ResponseWrapper(res, { code: 200 })
})

interface PatchApiRequest extends NextApiRequest {
	query: {
		id: string
	}
	body: ManageBotLimit
}

export default BotLimit
