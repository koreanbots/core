import { randomBytes } from 'crypto'
import { serialize } from 'cookie'
import { NextApiRequest, NextApiResponse } from 'next'

import ResponseWrapper from './ResponseWrapper'

type OauthProvider = 'discord' | 'github'

const cookieName = (provider: OauthProvider) => `oauth_state_${provider}`

const stateCookie = (provider: OauthProvider, value: string, maxAge: number) =>
	serialize(cookieName(provider), value, {
		maxAge,
		secure: process.env.NODE_ENV === 'production',
		httpOnly: true,
		sameSite: 'lax',
		path: `/api/auth/${provider}`,
	})

/** 인증을 시작한 브라우저를 콜백에서 확인할 수 있도록 state를 만들어 쿠키에 저장합니다. */
export const createOauthState = (res: NextApiResponse, provider: OauthProvider): string => {
	const state = randomBytes(32).toString('hex')
	res.setHeader('set-cookie', stateCookie(provider, state, 10 * 60))
	return state
}

/** 콜백의 state가 쿠키와 같은지 확인하고, 다시 쓰지 못하도록 쿠키를 지웁니다. */
export const checkOauthState = (
	req: NextApiRequest,
	res: NextApiResponse,
	provider: OauthProvider
): boolean => {
	const expected = req.cookies[cookieName(provider)]
	res.setHeader('set-cookie', stateCookie(provider, '', 0))
	if (!expected || req.query.state !== expected) {
		ResponseWrapper(res, {
			code: 400,
			message: '인증 요청을 확인할 수 없습니다. 처음부터 다시 시도해주세요.',
		})
		return false
	}
	return true
}
