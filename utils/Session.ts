import { createHash, randomBytes } from 'crypto'

import knex from './Knex'

/** 로그인 유지 시간(초) */
export const SESSION_MAX_AGE = 30 * 24 * 60 * 60

const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex')

export const isBlocked = (perm?: string): boolean => !!perm && perm !== 'user'

/** 새 세션을 만든 다음 토큰 반환 */
export async function createSession(userID: string): Promise<string> {
	const token = randomBytes(32).toString('hex')
	await knex('sessions')
		.where({ user_id: userID })
		.andWhere('expires_at', '<=', knex.raw('NOW()'))
		.del()
	await knex('sessions').insert({
		token_hash: hashToken(token),
		user_id: userID,
		expires_at: knex.raw('NOW() + INTERVAL ? SECOND', [SESSION_MAX_AGE]),
	})
	return token
}

/** 입력받은 토큰이 당시에 유효한지 확인 */
export async function getSessionUser(token?: string): Promise<string | false> {
	if (!token) return false
	const [user] = await knex('sessions')
		.join('users', 'users.id', 'sessions.user_id')
		.select(['users.id', 'users.perm'])
		.where({ 'sessions.token_hash': hashToken(token) })
		.andWhere('sessions.expires_at', '>', knex.raw('NOW()'))
	if (!user || isBlocked(user.perm)) return false
	return user.id
}

export async function deleteSession(token?: string): Promise<void> {
	if (!token) return
	await knex('sessions')
		.where({ token_hash: hashToken(token) })
		.del()
}
