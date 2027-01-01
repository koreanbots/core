import { NextPage } from 'next'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { NextSeo } from 'next-seo'
import { getJosaPicker } from 'josa'
import { ParsedUrlQuery } from 'querystring'

import { Bot, CsrfContext } from '@types'
import { get } from '@utils/Query'
import { checkBotFlag, makeBotURL } from '@utils/Tools'
import { KoreanbotsEndPoints } from '@utils/Constants'
import NotFound from 'pages/404'

const Container = dynamic(() => import('@components/Container'))
const DiscordAvatar = dynamic(() => import('@components/DiscordAvatar'))
const Segment = dynamic(() => import('@components/Segment'))
const Advertisement = dynamic(() => import('@components/Advertisement'))
const Message = dynamic(() => import('@components/Message'))
const BotMetrics = dynamic(() => import('@components/BotMetrics'))

const BotMetricsPage: NextPage<BotMetricsPageProps> = ({ data }) => {
	if (!data?.id) return <NotFound />

	return (
		<Container paddingTop className='py-10'>
			<NextSeo
				title={`${data.name} 통계`}
				description={`한국 디스코드 리스트에서 ${data.name}의 통계를 확인하세요.`}
				openGraph={{
					images: [
						{
							url: KoreanbotsEndPoints.CDN.avatar(data.id, { format: 'png', size: 256 }),
							width: 256,
							height: 256,
							alt: 'Bot Avatar',
						},
					],
				}}
			/>
			{data.state === 'blocked' ? (
				<div className='pb-40'>
					<Message type='error'>
						<h2 className='text-lg font-extrabold'>해당 봇은 관리자에 의해 삭제되었습니다.</h2>
					</Message>
				</div>
			) : (
				<>
					<Advertisement />
					<Link href={makeBotURL(data)} className='text-blue-500 hover:opacity-80'>
						<i className='fas fa-arrow-left mb-3 mt-3' /> <strong>{data.name}</strong>
						{getJosaPicker('로')(data.name)} 돌아가기
					</Link>
					<div className='my-4 flex items-center'>
						<DiscordAvatar
							userID={data.id}
							hash={data.avatar}
							size={128}
							className='mr-4 h-16 w-16 rounded-full bg-white'
						/>
						<h1 className='min-w-0 break-words text-3xl font-bold'>{data.name}</h1>
					</div>
					<Segment className='mb-16 py-6'>
						<BotMetrics id={data.id} />
					</Segment>
					<Advertisement />
				</>
			)}
		</Container>
	)
}

export const getServerSideProps = async (ctx: Context) => {
	const data = await get.bot.load(ctx.query.id)
	if (
		data?.vanity &&
		(checkBotFlag(data.flags, 'trusted') || checkBotFlag(data.flags, 'partnered')) &&
		data.vanity !== ctx.query.id
	)
		return {
			redirect: {
				destination: `/bots/${data.vanity}/metrics`,
				permanent: false,
			},
		}

	return { props: { data } }
}

interface BotMetricsPageProps {
	data: Bot
}

interface Context extends CsrfContext {
	query: URLQuery
}

interface URLQuery extends ParsedUrlQuery {
	id: string
}

export default BotMetricsPage
