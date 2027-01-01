import mongoose, { Schema } from 'mongoose'
import { getYYMMDD } from './Tools'

mongoose.set('strictQuery', true)

mongoose.connect(
	`mongodb://${process.env.MONGO_USER}:${process.env.MONGO_PASSWORD}@${
		process.env.MONGO_HOST || 'localhost'
	}/${process.env.MONGO_DATABASE}`
)

const db = mongoose.connection

db.on('error', console.error.bind(console, 'connection error:'))
db.once('open', () => console.log('[DB] Mongo Connected'))

const metrix = {
	// 봇마다 같은 날짜의 기록이 있으므로 unique 인덱스를 두면 안 됨
	day: { type: String, default: getYYMMDD },
	createdAt: { type: Date, default: Date.now },
	count: Number,
}
const botSchema = new mongoose.Schema({
	_id: String,
	serverMetrix: [metrix],
	viewMetrix: [metrix],
	voteMetrix: [{ ...metrix, increasement: { type: Number, default: 1 } }],
	inviteMetrix: [metrix],
	statsCallMetrix: [metrix],
	comments: [
		{
			author: String,
			date: { type: Date, defualt: Date.now },
			comment: String,
			rating: Number,
			upvotes: [String],
			downvotes: [String],
		},
	],
})

const serverSchema = new mongoose.Schema({
	_id: String,
	data: {},
})

const getModel = <TSchema extends Schema>(name: string, schema: TSchema) => {
	const create = () => mongoose.model(name, schema)
	// Next.js dev 서버의 HMR로 모듈이 다시 실행될 때 OverwriteModelError를 피하기 위해 기존 모델을 재사용합니다.
	return (mongoose.models[name] as ReturnType<typeof create>) || create()
}

export const Bots = getModel('bots', botSchema)
export const Servers = getModel('servers', serverSchema)
