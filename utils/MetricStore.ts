import { Bots } from './Mongo'
import { getYYMMDD } from './Tools'

const DUPLICATE_KEY = 11000

/** 오늘 집계를 1 증가시키고, 없으면 새로 추가 */
async function increaseToday(
	/** 봇 ID */
	id: string,
	/** 집계할 필드 */
	field: 'viewMetrix' | 'statsCallMetrix'
): Promise<void> {
	const day = getYYMMDD()
	const increase = () =>
		Bots.updateOne({ _id: id, [`${field}.day`]: day }, { $inc: { [`${field}.$.count`]: 1 } })
	if ((await increase()).matchedCount > 0) return
	try {
		await Bots.updateOne(
			{ _id: id, [`${field}.day`]: { $ne: day } },
			{ $push: { [field]: { day, count: 1 } } },
			{ upsert: true }
		)
	} catch (e) {
		// 다른 요청이 먼저 추가하면 조건에 맞는 문서가 없어 upsert가 _id 중복으로 실패함
		if (e.code !== DUPLICATE_KEY) throw e
		await increase()
	}
}

/** 봇 페이지 조회수를 1 증가 */
export async function recordBotView(
	/** 봇 ID */
	id: string
): Promise<void> {
	await increaseToday(id, 'viewMetrix')
}

/** 봇 정보 업데이트(stats API 호출) 횟수를 1 증가 */
export async function recordStatsCall(
	/** 봇 ID */
	id: string
): Promise<void> {
	await increaseToday(id, 'statsCallMetrix')
}
