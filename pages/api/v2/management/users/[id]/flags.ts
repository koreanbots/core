import { NextApiRequest } from 'next'
import { EmbedBuilder } from 'discord.js'

import RequestHandler from '@utils/RequestHandler'
import { get, update } from '@utils/Query'
import ResponseWrapper from '@utils/ResponseWrapper'
import { checkToken } from '@utils/Csrf'
import { checkUserFlag } from '@utils/Tools'
import { ManageUserFlags, ManageUserFlagsSchema } from '@utils/Yup'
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
	const wasStaff = checkUserFlag(target.flags, 'staff')
	const staff = validated.staff ?? wasStaff
	if (staff !== wasStaff) {
		// only the site owner may change the staff flag
		if (!process.env.OWNER_ID || userinfo.id !== process.env.OWNER_ID)
			return ResponseWrapper(res, { code: 403 })
		// the owner could not get back into the staff panel to undo this
		if (target.id === userinfo.id)
			return ResponseWrapper(res, {
				code: 400,
				message: '자신의 staff 플래그는 제거할 수 없습니다.',
			})
	}
	const before = Object.keys(manageableUserFlags).filter((el: keyof typeof manageableUserFlags) =>
		checkUserFlag(target.flags, el)
	)
	if (wasStaff) before.unshift('staff')
	const after = staff ? ['staff', ...validated.flags] : validated.flags
	await update.userFlags(target.id, validated.flags, staff)
	await discordLog(
		'USER/FLAGS',
		userinfo.id,
		new EmbedBuilder().setDescription(
			`${target.username} - <@${target.id}> ([${target.id}](${KoreanbotsEndPoints.URL.user(
				target.id
			)}))`
		),
		null,
		`${before.join(', ') || 'none'} → ${after.join(', ') || 'none'}`
	)
	return ResponseWrapper(res, { code: 200 })
})

interface PatchApiRequest extends NextApiRequest {
	query: {
		id: string
	}
	body: ManageUserFlags
}

export default UserFlags
