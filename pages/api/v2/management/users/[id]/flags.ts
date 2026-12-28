import { NextApiRequest } from 'next'
import { EmbedBuilder } from 'discord.js'

import RequestHandler from '@utils/RequestHandler'
import { get, update } from '@utils/Query'
import ResponseWrapper from '@utils/ResponseWrapper'
import { checkToken } from '@utils/Csrf'
import { checkUserFlag } from '@utils/Tools'
import { ManageFlags, ManageUserFlagsSchema } from '@utils/Yup'
import { discordLog } from '@utils/DiscordBot'
import { KoreanbotsEndPoints, manageableUserFlags } from '@utils/Constants'

const UserFlags = RequestHandler().patch(async (req: PatchApiRequest, res) => {
	const user = await get.Authorization(req.cookies.token)
	if (!user) return ResponseWrapper(res, { code: 401 })
	const userinfo = await get.user.load(user)
	if (!checkUserFlag(userinfo?.flags, 'staff')) return ResponseWrapper(res, { code: 403 })
	const target = await get.user.load(req.query.id)
	if (!target) return ResponseWrapper(res, { code: 404, message: '존재하지 않는 유저입니다.' })
	const validated = await ManageUserFlagsSchema.validate(req.body, { abortEarly: false })
		.then((el) => el)
		.catch((e) => {
			ResponseWrapper(res, { code: 400, errors: e.errors })
			return null
		})
	if (!validated) return
	const csrfValidated = checkToken(req, res, validated._csrf)
	if (!csrfValidated) return
	const before = Object.keys(manageableUserFlags).filter((el: keyof typeof manageableUserFlags) =>
		checkUserFlag(target.flags, el)
	)
	await update.userFlags(target.id, validated.flags)
	await discordLog(
		'USER/FLAGS',
		userinfo.id,
		new EmbedBuilder().setDescription(
			`${target.username} - <@${target.id}> ([${target.id}](${KoreanbotsEndPoints.URL.user(
				target.id
			)}))`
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

export default UserFlags
