import { NextPage, NextPageContext } from 'next'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { NextSeo } from 'next-seo'
import { ParsedUrlQuery } from 'querystring'

import { Bot, User } from '@types'
import { get } from '@utils/Query'
import { checkUserFlag, makeBotURL, parseCookie } from '@utils/Tools'
import Forbidden from '@components/Forbidden'
import NotFound from 'pages/404'

const Container = dynamic(() => import('@components/Container'))
const Login = dynamic(() => import('@components/Login'))
const BotMetrics = dynamic(() => import('@components/BotMetrics'))

const BotMetricsPage: NextPage<BotMetricsPageProps> = ({ bot, user }) => {
	if (!bot?.id) return <NotFound />
	if (!user)
		return (
			<Login>
				<NextSeo title='봇 통계' />
			</Login>
		)
	if (
		!(bot.owners as User[]).some((el) => el.id === user.id) &&
		!checkUserFlag(user.flags, 'staff')
	)
		return <Forbidden />

	return (
		<Container paddingTop className='pb-10 pt-5'>
			<NextSeo title={`${bot.name} 통계`} />
			<h1 className='text-3xl font-bold'>봇 통계</h1>
			<Link href={makeBotURL(bot)} className='mb-5 inline-block text-blue-500 hover:text-blue-400'>
				{bot.name}
			</Link>
			<BotMetrics id={bot.id} />
		</Container>
	)
}

export const getServerSideProps = async (ctx: Context) => {
	const parsed = parseCookie(ctx.req)
	const user = await get.Authorization(parsed?.token)
	return {
		props: {
			bot: await get.bot.load(ctx.query.id),
			user: await get.user.load(user || ''),
		},
	}
}

interface BotMetricsPageProps {
	bot: Bot
	user: User
}

interface Context extends NextPageContext {
	query: Query
}

interface Query extends ParsedUrlQuery {
	id: string
}

export default BotMetricsPage
