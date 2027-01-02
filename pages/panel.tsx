import { NextPage, NextPageContext } from 'next'
import { NextSeo } from 'next-seo'
import { useState } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/router'

import { botSubmitStates } from '@utils/Constants'
import { get } from '@utils/Query'
import { parseCookie } from '@utils/Tools'
import { KoreanbotsEndPoints } from '@utils/Constants'
import { Bot, Server, SubmittedBot, User } from '@types'
import Fetch from '@utils/Fetch'
import { getToken } from '@utils/Csrf'

const Container = dynamic(() => import('@components/Container'))
const ResponsiveGrid = dynamic(() => import('@components/ResponsiveGrid'))
const Button = dynamic(() => import('@components/Button'))
const BotCard = dynamic(() => import('@components/BotCard'))
const ServerCard = dynamic(() => import('@components/ServerCard'))
const SubmittedBotCard = dynamic(() => import('@components/SubmittedBotCard'))
const Login = dynamic(() => import('@components/Login'))

const SUBMITS_PER_PAGE = 8

const Panel: NextPage<PanelProps> = ({ logged, user, submits, csrfToken }) => {
	const router = useRouter()
	const [filterIndex, setFilterIndex] = useState(0)
	const [submitLimit, setSubmitLimit] = useState(SUBMITS_PER_PAGE)
	if (!logged)
		return (
			<Login>
				<NextSeo title='관리 패널' />
			</Login>
		)

	const submitFilters = [
		{ label: '전체', items: submits },
		...botSubmitStates.map((label, state) => ({
			label,
			items: submits.filter((submit) => submit.state === state),
		})),
	]
	const filteredSubmits = submitFilters[filterIndex].items

	return (
		<Container paddingTop className='pb-10 pt-5'>
			<NextSeo title='관리 패널' />
			<h1 className='text-4xl font-bold'>관리 패널</h1>
			<h2 className='mt-4 text-2xl font-bold'>깃허브 계정 연동</h2>
			<p className='mb-2 text-gray-400'>연동한 깃허브 계정은 프로필에 표시됩니다.</p>
			<Button
				className={`${
					user.github ? 'bg-red-600 text-white' : 'bg-gray-200 dark:bg-github-black'
				} hover:opacity-80`}
				onClick={
					user.github
						? async () => {
								await Fetch(
									'/api/auth/github',
									{
										method: 'DELETE',
										body: JSON.stringify({
											_csrf: csrfToken,
										}),
									},
									true
								)
								router.reload()
						  }
						: null
				}
				href={user.github ? null : KoreanbotsEndPoints.github}
			>
				<i className='fab fa-github' /> 깃허브 계정 연동 {user.github ? '취소' : ''}
			</Button>
			<div className='mt-6'>
				<h2 className='text-3xl font-bold'>나의 봇</h2>
				{user.bots.length === 0 ? (
					<h2 className='text-xl'>소유한 봇이 없습니다.</h2>
				) : (
					<ResponsiveGrid>
						{(user.bots as Bot[]).map((bot) => (
							<BotCard key={bot.id} bot={bot} manage />
						))}
					</ResponsiveGrid>
				)}
			</div>
			<div className='mt-6'>
				<h2 className='text-3xl font-bold'>나의 서버</h2>
				{user.servers.length === 0 ? (
					<h2 className='text-xl'>소유한 서버가 없습니다.</h2>
				) : (
					<ResponsiveGrid>
						{(user.servers as Server[]).map((server) => (
							<ServerCard key={server.id} server={server} type='manage' />
						))}
					</ResponsiveGrid>
				)}
			</div>
			<div className='mt-6'>
				<h2 className='text-3xl font-bold'>봇 심사이력</h2>
				{submits.length === 0 ? (
					<h2 className='text-xl'>심사이력이 없습니다.</h2>
				) : (
					<>
						<p className='text-left text-sm font-medium text-gray-400'>
							자세히 보려면 카드를 클릭하세요.
						</p>
						<fieldset className='mt-4 grid grid-cols-2 gap-2 sm:flex'>
							<legend className='sr-only'>봇 심사 상태</legend>
							{submitFilters.map(({ label, items }, index) => (
								<label key={label} className='cursor-pointer'>
									<input
										type='radio'
										name='submitFilter'
										className='peer sr-only'
										checked={filterIndex === index}
										onChange={() => {
											setFilterIndex(index)
											setSubmitLimit(SUBMITS_PER_PAGE)
										}}
									/>
									<span className='block rounded-md bg-gray-100 px-4 py-2.5 text-center text-sm font-medium transition-colors peer-checked:bg-discord-blurple peer-checked:font-bold peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-koreanbots-blue peer-focus-visible:ring-offset-2 dark:bg-discord-black'>
										{label} ({items.length})
									</span>
								</label>
							))}
						</fieldset>
						<div className='mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4'>
							{filteredSubmits.length === 0 && (
								<p className='col-span-full' role='status'>
									해당 상태의 심사이력이 없습니다.
								</p>
							)}
							{filteredSubmits.slice(0, submitLimit).map((el) => (
								<SubmittedBotCard
									key={el.date}
									href={`/pendingBots/${el.id}/${el.date}`}
									submit={el}
								/>
							))}
						</div>
						{submitLimit < filteredSubmits.length && (
							<div className='pt-4 text-center'>
								<Button onClick={() => setSubmitLimit(submitLimit + SUBMITS_PER_PAGE)}>
									더보기
								</Button>
							</div>
						)}
					</>
				)}
			</div>
		</Container>
	)
}

export const getServerSideProps = async (ctx: NextPageContext) => {
	const parsed = parseCookie(ctx.req)
	const user = (await get.Authorization(parsed?.token)) || ''
	const submits = await get.botSubmits.load(user)

	return {
		props: {
			logged: !!user,
			user: await get.user.load(user),
			submits,
			csrfToken: getToken(ctx.req, ctx.res),
		},
	}
}

interface PanelProps {
	logged: boolean
	user: User
	submits: SubmittedBot[]
	csrfToken: string
}

export default Panel
