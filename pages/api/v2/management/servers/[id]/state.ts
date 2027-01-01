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

const ServerState = RequestHandler().patch(async (req: PatchApiRequest, res) => {
	const user = await get.Authorization(req.cookies.token)
	if (!user) return ResponseWrapper(res, { code: 401 })
	const userinfo = await get.user.load(user)
	if (!checkUserFlag(userinfo?.flags, 'staff')) return ResponseWrapper(res, { code: 403 })
	const server = await get.server.load(req.query.id)
	if (!server) return ResponseWrapper(res, { code: 404, message: '존재하지 않는 서버입니다.' })
	const validated = await ManageStateSchema.validate(req.body, { abortEarly: false })
		.then((el) => el)
		.catch((e) => {
			ResponseWrapper(res, { code: 400, errors: e.errors })
			return null
		})
	if (!validated) return
	const csrfValidated = checkToken(req, res, validated._csrf)
	if (!csrfValidated) return
	await update.serverState(server.id, validated.state)
	await discordLog(
		'SERVER/STATE',
		userinfo.id,
		new EmbedBuilder().setDescription(
			`${server.name} - [${server.id}](${KoreanbotsEndPoints.URL.server(server.id)})`
		),
		null,
		`${server.state} → ${validated.state}`
	)
	return ResponseWrapper(res, { code: 200 })
})

interface PatchApiRequest extends NextApiRequest {
	query: {
		id: string
	}
	body: ManageState
}

export default ServerState
