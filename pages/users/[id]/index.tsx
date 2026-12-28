import { NextPage, NextPageContext } from 'next'
import { useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { SnowflakeUtil } from 'discord.js'
import { ParsedUrlQuery } from 'querystring'
import { josa } from 'josa'

import { Bot, User, Theme, Server } from '@types'
import { get } from '@utils/Query'
import { checkUserFlag, parseCookie } from '@utils/Tools'
import { getToken } from '@utils/Csrf'

import NotFound from '../../404'
import { KoreanbotsEndPoints, manageableUserFlags } from '@utils/Constants'
import Fetch from '@utils/Fetch'
import { NextSeo } from 'next-seo'
import { useRouter } from 'next/router'

const Container = dynamic(() => import('@components/Container'))
const DiscordAvatar = dynamic(() => import('@components/DiscordAvatar'))
const Divider = dynamic(() => import('@components/Divider'))
const BotCard = dynamic(() => import('@components/BotCard'))
const ServerCard = dynamic(() => import('@components/ServerCard'))
const ResponsiveGrid = dynamic(() => import('@components/ResponsiveGrid'))
const Tag = dynamic(() => import('@components/Tag'))
const Advertisement = dynamic(() => import('@components/Advertisement'))
const Tooltip = dynamic(() => import('@components/Tooltip'))
const Button = dynamic(() => import('@components/Button'))
const Modal = dynamic(() => import('@components/Modal'))
const Selects = dynamic(() => import('@components/Form/Selects'))
const Toggle = dynamic(() => import('@components/Toggle'))

const Users: NextPage<UserProps> = ({ user, data, isOwner, csrfToken, theme }) => {
	const router = useRouter()
	const [flagsModal, setFlagsModal] = useState(false)
	const [staff, setStaff] = useState<boolean>(checkUserFlag(data?.flags, 'staff'))
	const [selectedFlags, setSelectedFlags] = useState<string[]>(
		Object.keys(manageableUserFlags).filter((el: keyof typeof manageableUserFlags) =>
			checkUserFlag(data?.flags, el)
		)
	)
	if (!data?.id) return <NotFound />
	return (
		<Container paddingTop className='py-10'>
			<NextSeo
				title={data.globalName}
				description={
					data.bots.length === 0
						? `${data.globalName}님의 프로필입니다.`
						: josa(
								`${(data.bots as Bot[])
									.slice(0, 5)
									.map((el) => el.name)
									.join(', ')}#{을} 제작합니다.`
						  )
				}
				openGraph={{
					images: [
						{
							url: KoreanbotsEndPoints.CDN.avatar(data.id, { format: 'png', size: 256 }),
							width: 256,
							height: 256,
							alt: 'User Avatar',
						},
					],
				}}
			/>
			<div className='lg:flex'>
				<div className='mx-auto w-3/5 text-center lg:w-1/6'>
					<DiscordAvatar size={512} userID={data.id} className='w-full rounded-full' hash={data.avatar} />
				</div>
				<div className='w-full grow px-5 py-10 text-center lg:w-5/12 lg:text-left'>
					<div>
						{data.tag !== '0' ? (
							<div className='mb-1 mt-3 lg:flex '>
								<h1 className='text-4xl font-bold'>{data.username}</h1>
								<span className='ml-0.5 mt-1 text-3xl font-semibold text-gray-400'>
									#{data.tag}
								</span>
							</div>
						) : (
							<div className='mb-1 mt-3 flex-col lg:flex'>
								<h1 className='text-4xl font-bold'>{data.globalName}</h1>
								<span className='mt-1 text-2xl font-semibold text-gray-400'>@{data.username}</span>
							</div>
						)}
						<div className='badges mb-2 flex justify-center lg:justify-start'>
							{checkUserFlag(data.flags, 'staff') && (
								<Tooltip text='한국 디스코드 리스트 스탭입니다.' direction='left'>
									<div className='pr-5 text-2xl text-koreanbots-blue'>
										<i className='fas fa-hammer' />
									</div>
								</Tooltip>
							)}
							{checkUserFlag(data.flags, 'bughunter') && (
								<Tooltip text='버그를 많이 제보해주신 분입니다.' direction='left'>
									<div className='pr-5 text-2xl text-emerald-500'>
										<i className='fas fa-bug' />
									</div>
								</Tooltip>
							)}
						</div>
						{data.github && (
							<Tag
								newTab
								text={
									<>
										<i className='fab fa-github' /> {data.github}
									</>
								}
								github
								href={`https://github.com/${data.github}`}
							/>
						)}
						{user?.id !== data.id && (
							<div className='mt-2 list-none'>
								<Link
									href={`/users/${router.query.id}/report`}
									className='cursor-pointer text-red-600 hover:underline'
									aria-hidden='true'
								>
									<i className='far fa-flag' />
									신고하기
								</Link>
							</div>
						)}
						{checkUserFlag(user?.flags, 'staff') && (
							<div className='mt-4'>
								<Button onClick={() => setFlagsModal(true)}>
									<i className='fas fa-flag' /> 플래그 수정
								</Button>
								<Modal
									full
									header={`${data.username} 플래그 수정하기`}
									isOpen={flagsModal}
									dark={theme === 'dark'}
									onClose={() => setFlagsModal(false)}
									closeIcon
								>
									<div className='text-left'>
										<p className='mb-3 text-gray-400'>
											TEAM에게만 표시되는 설정입니다. 유저에게 부여된 플래그를 변경합니다.
										</p>
										<Selects
											options={Object.entries(manageableUserFlags).map(([value, description]) => ({
												value,
												label: value,
												description,
											}))}
											handleChange={(value) => setSelectedFlags(value.map((v) => v.value))}
											handleTouch={() => null}
											values={selectedFlags}
											setValues={setSelectedFlags}
											menuPortalTheme={theme === 'dark' ? 'dark' : 'light'}
										/>
										{isOwner && (
											<>
												<Divider />
												<div className='flex items-center'>
													<div className='grow py-1'>
														<h3 className='text-lg font-semibold'>staff</h3>
														<p className='text-gray-400'>
															TEAM 권한을 부여합니다. 사이트 소유자만 변경할 수 있습니다.
														</p>
													</div>
													<Toggle checked={staff} onChange={() => setStaff(!staff)} />
												</div>
											</>
										)}
										<div className='mt-4'>
											<Button
												disabled={selectedFlags.length === 0}
												onClick={() => setSelectedFlags([])}
											>
												<i className='fas fa-times' /> 모두 지우기
											</Button>
											<Button
												onClick={async () => {
													const res = await Fetch(`/management/users/${data.id}/flags`, {
														method: 'PATCH',
														body: JSON.stringify({
															flags: selectedFlags,
															...(isOwner && { staff }),
															_csrf: csrfToken,
														}),
													})
													if (res.code === 200) {
														alert('플래그를 변경했습니다.')
														window.location.reload()
													} else alert(res.message)
												}}
												className='bg-red-500 text-white hover:opacity-80'
											>
												<i className='far fa-save' /> 저장
											</Button>
										</div>
									</div>
								</Modal>
							</div>
						)}
					</div>
				</div>
			</div>
			<Divider />
			<h2 className='mt-8 pb-4 text-3xl font-bold'>소유한 봇</h2>

			{data.bots.length === 0 ? (
				<h2 className='text-xl'>소유한 봇이 없습니다.</h2>
			) : (
				<ResponsiveGrid>
					{(data.bots as Bot[])
						.filter((el) => el.state !== 'blocked')
						.map((bot: Bot) => (
							<BotCard key={bot.id} bot={bot} />
						))}
				</ResponsiveGrid>
			)}

			<h2 className='py-4 text-3xl font-bold'>소유한 서버</h2>
			{data.servers.length === 0 ? (
				<h2 className='text-xl'>소유한 서버가 없습니다.</h2>
			) : (
				<ResponsiveGrid>
					{(data.servers as Server[]).map((server: Server) => (
						<ServerCard type='list' key={server.id} server={server} />
					))}
				</ResponsiveGrid>
			)}
			<Advertisement />
		</Container>
	)
}

export const getServerSideProps = async (ctx: Context) => {
	const parsed = parseCookie(ctx.req)

	const user = (await get.Authorization(parsed?.token)) || ''
	const data = await get.user.load(ctx.query.id)
	return {
		props: {
			user: (await get.user.load(user)) || {},
			data,
			isOwner: !!process.env.OWNER_ID && user === process.env.OWNER_ID,
			date: Number(SnowflakeUtil.deconstruct(data?.id ?? '0')?.timestamp),
			csrfToken: getToken(ctx.req, ctx.res),
		},
	}
}

interface UserProps {
	user: User
	data: User
	isOwner: boolean
	csrfToken: string
	theme: Theme
}

interface Context extends NextPageContext {
	query: URLQuery
}

interface URLQuery extends ParsedUrlQuery {
	id: string
}

export default Users
