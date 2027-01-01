import { NextApiRequest } from 'next'
import { EmbedBuilder } from 'discord.js'

import RequestHandler from '@utils/RequestHandler'
import { get, update } from '@utils/Query'
import ResponseWrapper from '@utils/ResponseWrapper'
import { checkToken } from '@utils/Csrf'
import { checkServerFlag, checkUserFlag } from '@utils/Tools'
import { ManageFlags, ManageServerFlagsSchema } from '@utils/Yup'
import { discordLog } from '@utils/DiscordBot'
import { KoreanbotsEndPoints, manageableServerFlags } from '@utils/Constants'

const ServerFlags = RequestHandler().patch(async (req: PatchApiRequest, res) => {
	const user = await get.Authorization(req.cookies.token)
	if (!user) return ResponseWrapper(res, { code: 401 })
	const userinfo = await get.user.load(user)
	if (!checkUserFlag(userinfo?.flags, 'staff')) return ResponseWrapper(res, { code: 403 })
	const server = await get.server.load(req.query.id)
	if (!server) return ResponseWrapper(res, { code: 404, message: '존재하지 않는 서버입니다.' })
	const validated = await ManageServerFlagsSchema.validate(req.body, { abortEarly: false })
		.then((el) => el)
		.catch((e) => {
			ResponseWrapper(res, { code: 400, errors: e.errors })
			return null
		})
	if (!validated) return
	const csrfValidated = checkToken(req, res, validated._csrf)
	if (!csrfValidated) return
	const before = Object.keys(manageableServerFlags).filter(
		(el: keyof typeof manageableServerFlags) => checkServerFlag(server.flags, el)
	)
	await update.serverFlags(server.id, validated.flags)
	await discordLog(
		'SERVER/FLAGS',
		userinfo.id,
		new EmbedBuilder().setDescription(
			`${server.name} - [${server.id}](${KoreanbotsEndPoints.URL.server(server.id)})`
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

export default ServerFlags
