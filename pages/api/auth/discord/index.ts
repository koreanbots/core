import { NextApiRequest, NextApiResponse } from 'next'
import { generateOauthURL } from '@utils/Tools'
import { createOauthState } from '@utils/OauthState'
import RequestHandler from '@utils/RequestHandler'

const Discord = RequestHandler().get(async (_req: NextApiRequest, res: NextApiResponse) => {
	const state = createOauthState(res, 'discord')
	res.setHeader('Cache-Control', 'no-store')
	res.redirect(
		302,
		generateOauthURL('discord', process.env.DISCORD_CLIENT_ID, state, process.env.DISCORD_SCOPE)
	)
})

export default Discord
