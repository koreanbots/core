import knex from '../utils/Knex'
import { get } from '../utils/Query'

jest.mock('../utils/Knex', () => ({ raw: jest.fn() }))
jest.mock('../utils/DiscordBot', () => ({}))
jest.mock('../utils/Mongo', () => ({}))

describe.each(['list', 'serverList'] as const)('%s search', (key) => {
	test.each([
		['100% 음악', '100% 음악*'],
		['%41', '%41*'],
	])('preserves literal percent signs in %s', async (query, expected) => {
		const raw = knex.raw as jest.Mock
		raw
			.mockReset()
			.mockResolvedValueOnce([[{ 'count(*)': 0 }]])
			.mockResolvedValueOnce([[]])

		await get[key].search.load(JSON.stringify({ query, page: 1 }))

		expect(raw).toHaveBeenCalledTimes(2)
		for (const [, bindings] of raw.mock.calls) {
			expect(bindings).toContain(expected)
		}
	})
})
