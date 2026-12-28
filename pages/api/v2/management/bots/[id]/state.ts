import { NextApiRequest } from 'next'
import { EmbedBuilder } from 'discord.js'

import RequestHandler from '@utils/RequestHandler'
import { get, update } from '@utils/Query'
import ResponseWrapper from '@utils/ResponseWrapper'
import { checkToken } from '@utils/Csrf'
import { checkUserFlag } from '@utils/Tools'
import { ManageState, ManageStateSchema } from '@utils/Yup'
import { discordLog } from '@utils/DiscordBot'
import { KoreanbotsEndPoints } from '@utils/Constants'

const BotState = RequestHandler().patch(async (req: PatchApiRequest, res) => {
	const user = await get.Authorization(req.cookies.token)
	if (!user) return ResponseWrapper(res, { code: 401 })
	const userinfo = await get.user.load(user)
	if (!checkUserFlag(userinfo?.flags, 'staff')) return ResponseWrapper(res, { code: 403 })
	const bot = await get.bot.load(req.query.id)
	if (!bot) return ResponseWrapper(res, { code: 404, message: '존재하지 않는 봇입니다.' })
	const validated = await ManageStateSchema.validate(req.body, { abortEarly: false })
		.then((el) => el)
		.catch((e) => {
			ResponseWrapper(res, { code: 400, errors: e.errors })
			return null
		})
	if (!validated) return
	const csrfValidated = checkToken(req, res, validated._csrf)
	if (!csrfValidated) return
	await update.botState(bot.id, validated.state)
	await discordLog(
		'BOT/STATE',
		userinfo.id,
		new EmbedBuilder().setDescription(
			`${bot.name} - <@${bot.id}> ([${bot.id}](${KoreanbotsEndPoints.URL.bot(bot.id)}))`
		),
		null,
		`${bot.state} → ${validated.state}`
	)
	return ResponseWrapper(res, { code: 200 })
})

interface PatchApiRequest extends NextApiRequest {
	query: {
		id: string
	}
	body: ManageState
}

export default BotState
