import { ServerReportSchema } from '../utils/Yup'

test('서버 신고는 서버용 저작권 항목을 허용하고 봇 전용 항목은 거부한다', async () => {
	const description = '가'.repeat(100)
	const report = { category: '저작권 위반 등 권리 침해', description }

	await expect(ServerReportSchema.validate(report)).resolves.toEqual(report)
	await expect(
		ServerReportSchema.validate({ category: '봇을 이용한 테러', description })
	).rejects.toMatchObject({ path: 'category' })
})
