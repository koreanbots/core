import { serialize } from 'cookie'
import { deleteSession } from '@utils/Session'
import RequestHandler from '@utils/RequestHandler'

const Logout = RequestHandler().get(async (req, res) => {
	res.setHeader('Cache-control', 'no-cache')
	res.setHeader(
		'set-cookie',
		serialize('token', '', {
			maxAge: -1,
			path: '/',
		})
	)
	await deleteSession(req.cookies.token)
	res.redirect(301, '/')
})
export default Logout
