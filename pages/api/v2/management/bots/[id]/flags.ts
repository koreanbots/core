import { NextApiRequest } from 'next'
import { EmbedBuilder } from 'discord.js'

import RequestHandler from '@utils/RequestHandler'
import { get, update } from '@utils/Query'
import ResponseWrapper from '@utils/ResponseWrapper'
import { checkToken } from '@utils/Csrf'
import { checkBotFlag, checkUserFlag } from '@utils/Tools'
import { ManageFlags, ManageBotFlagsSchema } from '@utils/Yup'
import { discordLog } from '@utils/DiscordBot'
import { KoreanbotsEndPoints, manageableBotFlags } from '@utils/Constants'

const BotFlags = RequestHandler().patch(async (req: PatchApiRequest, res) => {
	const user = await get.Authorization(req.cookies.token)
	if (!user) return ResponseWrapper(res, { code: 401 })
	const userinfo = await get.user.load(user)
	if (!checkUserFlag(userinfo?.flags, 'staff')) return ResponseWrapper(res, { code: 403 })
	const bot = await get.bot.load(req.query.id)
	if (!bot) return ResponseWrapper(res, { code: 404, message: '존재하지 않는 봇입니다.' })
	const validated = await ManageBotFlagsSchema.validate(req.body, { abortEarly: false })
		.then((el) => el)
		.catch((e) => {
			ResponseWrapper(res, { code: 400, errors: e.errors })
			return null
		})
	if (!validated) return
	const csrfValidated = checkToken(req, res, validated._csrf)
	if (!csrfValidated) return
	const before = Object.keys(manageableBotFlags).filter((el: keyof typeof manageableBotFlags) =>
		checkBotFlag(bot.flags, el)
	)
	await update.botFlags(bot.id, validated.flags)
	await discordLog(
		'BOT/FLAGS',
		userinfo.id,
		new EmbedBuilder().setDescription(
			`${bot.name} - <@${bot.id}> ([${bot.id}](${KoreanbotsEndPoints.URL.bot(bot.id)}))`
		),
		null,
		`${before.join(', ') || 'none'} → ${validated.flags.join(', ') || 'none'}`
	)
	return ResponseWrapper(res, { code: 200 })
})

interface PatchApiRequest extends NextApiRequest {
	query: {
		id: string
	}
	body: ManageFlags
}

export default BotFlags
