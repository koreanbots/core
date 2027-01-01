import { NextPage, NextPageContext } from 'next'
import { useState } from 'react'
import { useRouter } from 'next/router'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { NextSeo } from 'next-seo'
import { Form, Formik } from 'formik'
import { ParsedUrlQuery } from 'querystring'
import { getJosaPicker } from 'josa'

import { get } from '@utils/Query'
import {
	checkBotFlag,
	checkUserFlag,
	cleanObject,
	makeBotURL,
	parseCookie,
	redirectTo,
} from '@utils/Tools'
import { ManageBot, getManageBotSchema } from '@utils/Yup'
import {
	botCategories,
	botCategoryDescription,
	botEnforcements,
	botStatLimits,
	library,
	manageableBotFlags,
	manageableStates,
} from '@utils/Constants'
import { Bot, Theme, User } from '@types'
import { getToken } from '@utils/Csrf'
import Fetch from '@utils/Fetch'

import NotFound from 'pages/404'
import Forbidden from '@components/Forbidden'

const Label = dynamic(() => import('@components/Form/Label'))
const Input = dynamic(() => import('@components/Form/Input'))
const Divider = dynamic(() => import('@components/Divider'))
const Redirect = dynamic(() => import('@components/Redirect'))
const TextArea = dynamic(() => import('@components/Form/TextArea'))
const Segment = dynamic(() => import('@components/Segment'))
const Markdown = dynamic(() => import('@components/Markdown'))
const Select = dynamic(() => import('@components/Form/Select'))
const Selects = dynamic(() => import('@components/Form/Selects'))
const Button = dynamic(() => import('@components/Button'))
const Container = dynamic(() => import('@components/Container'))
const DiscordAvatar = dynamic(() => import('@components/DiscordAvatar'))
const Tag = dynamic(() => import('@components/Tag'))
const Message = dynamic(() => import('@components/Message'))
const Modal = dynamic(() => import('@components/Modal'))
const Captcha = dynamic(() => import('@components/Captcha'))
const Login = dynamic(() => import('@components/Login'))

const ManageBotPage: NextPage<ManageBotProps> = ({ bot, user, csrfToken, theme }) => {
	const [data, setData] = useState(null)
	const [adminModal, setAdminModal] = useState(false)
	const [transferModal, setTransferModal] = useState(false)
	const [deleteModal, setDeleteModal] = useState(false)
	const [state, setState] = useState<string>(bot?.state)
	const [selectedState, setSelectedState] = useState<string>(bot?.state)
	const currentFlags = Object.keys(manageableBotFlags).filter(
		(el: keyof typeof manageableBotFlags) => checkBotFlag(bot?.flags, el)
	)
	const [flags, setFlags] = useState<string[]>(currentFlags)
	const [selectedFlags, setSelectedFlags] = useState<string[]>(currentFlags)
	const [stats, setStats] = useState({ servers: bot?.servers, shards: bot?.shards })
	const flagsChanged = [...flags].sort().join() !== [...selectedFlags].sort().join()
	const router = useRouter()

	async function submitBot(value: ManageBot) {
		const res = await Fetch(`/bots/${bot.id}`, {
			method: 'PATCH',
			body: JSON.stringify(cleanObject<ManageBot>(value)),
		})
		setData(res)
	}

	async function getUser(id: string) {
		const u = await Fetch<User>(`/users/${encodeURIComponent(id)}`)
		if (u.code === 200 && u.data) return u.data
		else return null
	}

	if (!bot?.id) return <NotFound />
	if (!user)
		return (
			<Login>
				<NextSeo title='봇 정보 수정하기' description='봇의 정보를 수정합니다.' />
			</Login>
		)
	if (
		!(bot.owners as User[]).find((el) => el.id === user.id) &&
		!checkUserFlag(user.flags, 'staff')
	)
		return <Forbidden />
	const isPerkAvailable = checkBotFlag(bot.flags, 'trusted') || checkBotFlag(bot.flags, 'partnered')
	return (
		<Container paddingTop className='pb-10 pt-5'>
			<NextSeo title={`${bot.name} 수정하기`} description='봇의 정보를 수정합니다.' />
			<h1 className='mb-8 text-3xl font-bold'>봇 관리하기</h1>
			<Formik
				initialValues={cleanObject({
					agree: false,
					id: bot.id,
					prefix: bot.prefix,
					library: bot.lib,
					category: bot.category,
					enforcements: bot.enforcements,
					intro: bot.intro,
					desc: bot.desc,
					website: bot.web,
					url: bot.url,
					git: bot.git,
					discord: bot.discord,
					vanity: isPerkAvailable && bot.vanity,
					banner: isPerkAvailable && bot.banner,
					bg: isPerkAvailable && bot.bg,
					_csrf: csrfToken,
				})}
				validationSchema={getManageBotSchema(isPerkAvailable)}
				onSubmit={submitBot}
			>
				{({ errors, touched, values, setFieldTouched, setFieldValue }) => (
					<Form>
						<div className='text-ceznter md:flex md:text-left'>
							<DiscordAvatar
								userID={bot.id}
								className='mx-auto rounded-full md:mx-1'
								hash={bot.avatar}
							/>
							<div className='px-8 py-6 md:w-2/3'>
								<h1 className='text-3xl font-bold'>
									{bot.name}#{bot.tag}
								</h1>
								<h2>ID: {bot.id}</h2>
							</div>
						</div>
						{data ? (
							data.code === 200 ? (
								<div className='mt-4'>
									<Redirect to={makeBotURL(bot)}>
										<Message type='success'>
											<h2 className='text-lg font-extrabold'>정보를 저장했습니다.</h2>
											<p>반영까지는 시간이 조금 걸릴 수 있습니다!</p>
										</Message>
									</Redirect>
								</div>
							) : (
								<div className='mt-4'>
									<Message type='error'>
										<h2 className='text-lg font-extrabold'>
											{data.message || '오류가 발생했습니다.'}
										</h2>
										<ul className='list-inside list-disc'>
											{data.errors?.map((el, n) => <li key={n}>{el}</li>)}
										</ul>
									</Message>
								</div>
							)
						) : (
							''
						)}
						<Label
							For='prefix'
							label='접두사'
							labelDesc='봇의 사용시 앞 쪽에 붙은 기호를 의미합니다. (Prefix)'
							error={errors.prefix && touched.prefix ? errors.prefix : null}
							short
							required
						>
							<Input name='prefix' placeholder='!' />
						</Label>
						<Label
							For='library'
							label='라이브러리'
							labelDesc='봇에 사용된 라이브러리를 선택해주세요. 해당되는 라이브러리가 없다면 기타를 선택해주세요.'
							short
							required
							error={errors.library && touched.library ? errors.library : null}
						>
							<Select
								value={{ label: bot.lib, value: bot.lib }}
								options={library.map((el) => ({ label: el, value: el }))}
								handleChange={(value) => setFieldValue('library', value.value)}
								handleTouch={() => setFieldTouched('library', true)}
							/>
						</Label>
						<Label
							For='category'
							label='카테고리'
							labelDesc='봇에 해당되는 카테고리를 선택해주세요'
							required
							error={errors.category && touched.category ? (errors.category as string) : null}
						>
							<Selects
								options={botCategories.map((el) => ({
									label: el,
									value: el,
									description: botCategoryDescription[el],
								}))}
								handleChange={(value) => {
									setFieldValue(
										'category',
										value.map((v) => v.value)
									)
								}}
								handleTouch={() => setFieldTouched('category', true)}
								values={values.category as string[]}
								setValues={(value) => setFieldValue('category', value)}
							/>
							<span className='mt-1 text-sm text-gray-400'>
								봇 카드에는 앞 3개의 카테고리만 표시됩니다. 드래그하여 카테고리를 정렬하세요.{' '}
								<strong>반드시 해당되는 카테고리만 선택해주세요.</strong>
							</span>
						</Label>
						<Divider />
						<Label
							For='website'
							label='웹사이트'
							labelDesc='봇의 웹사이트를 작성해주세요.'
							error={errors.website && touched.website ? errors.website : null}
						>
							<Input name='website' placeholder='https://koreanbots.dev' />
						</Label>
						<Label
							For='git'
							label='Git URL'
							labelDesc='봇 소스코드의 Git 주소를 입력해주세요 (오픈소스인 경우)'
							error={errors.git && touched.git ? errors.git : null}
						>
							<Input name='git' placeholder='https://github.com/koreanbots/koreanbots' />
						</Label>
						<Label
							For='inviteLink'
							label='초대링크'
							labelDesc='봇의 초대링크입니다. 비워두시면 자동으로 생성합니다.'
							error={errors.url && touched.url ? errors.url : null}
						>
							<Input
								name='url'
								placeholder='https://discord.com/oauth2/authorize?client_id=653534001742741552&scope=bot&permissions=0'
							/>
							<span className='mt-1 text-sm text-gray-400'>
								<Link
									href='/calculator'
									rel='noreferrer'
									target='_blank'
									className='text-blue-500 hover:text-blue-400'
								>
									이곳
								</Link>
								에서 초대링크를 생성하실 수 있습니다!
							</span>
						</Label>
						<Label
							For='discord'
							label='지원 디스코드 서버'
							labelDesc='봇의 지원 디스코드 서버를 입력해주세요. (봇에 대해 도움을 받을 수 있는 공간입니다.)'
							error={errors.discord && touched.discord ? errors.discord : null}
							short
						>
							<div className='flex items-center'>
								discord.gg/
								<Input name='discord' placeholder='JEh53MQ' />
							</div>
						</Label>
						<Divider />
						<Label
							For='intro'
							label='봇 소개'
							labelDesc='봇을 소개할 수 있는 간단한 설명을 적어주세요. (최대 60자)'
							error={errors.intro && touched.intro ? errors.intro : null}
							required
						>
							<Input name='intro' placeholder='국내 봇을 한 곳에서.' />
						</Label>
						<Label
							For='intro'
							label='봇 설명'
							labelDesc={
								<>
									봇을 자세하게 설명해주세요! (최대 1500자)
									<br />
									마크다운을 지원합니다!
								</>
							}
							error={errors.desc && touched.desc ? errors.desc : null}
							required
						>
							<TextArea
								name='desc'
								placeholder='봇에 대해 최대한 자세히 설명해주세요!'
								theme={theme === 'dark' ? 'dark' : 'light'}
								value={values.desc}
								setValue={(value) => setFieldValue('desc', value)}
								max={1500}
							/>
						</Label>
						<Label
							For='preview'
							label='설명 미리보기'
							labelDesc='다음 결과는 실제와 다를 수 있습니다'
						>
							<Segment>
								<Markdown text={values.desc} theme={theme} />
							</Segment>
						</Label>
						{isPerkAvailable && (
							<>
								<Divider />
								<h2 className='pt-2 text-2xl font-semibold text-koreanbots-green'>
									신뢰된 봇 특전 설정
								</h2>
								<span className='mt-1 text-sm text-gray-400'>
									신뢰된 봇의 혜택을 만나보세요. (커스텀 URL과 배너/배경 이미지는 이용약관 및
									가이드라인을 준수해야하며 위반 시 신뢰된 봇 자격이 박탈될 수 있습니다.)
								</span>
								<Label
									For='vanity'
									label='한디리 커스텀 URL'
									labelDesc='고유한 커스텀 URL을 설정해주세요.'
									error={errors.vanity && touched.vanity ? errors.vanity : null}
								>
									<div className='flex items-center'>
										koreanbots.dev/bots/
										<Input name='vanity' placeholder='koreanbots' />
									</div>
								</Label>
								<Label
									For='banner'
									label='배너 URL'
									labelDesc='봇 목록의 카드에 표시되는 이미지입니다.'
									error={errors.banner && touched.banner ? errors.banner : null}
								>
									<Input name='banner' placeholder='https://koreanbots.dev/logo.png' />
								</Label>
								<Label
									For='bg'
									label='배경 URL'
									labelDesc='봇 페이지 배경에 표시되는 이미지입니다.'
									error={errors.bg && touched.bg ? errors.bg : null}
								>
									<Input name='bg' placeholder='https://koreanbots.dev/logo.png' />
								</Label>
							</>
						)}
						<Divider />
						<Label
							For='enforcements'
							label='필수 고지 내용'
							labelDesc='내용에 해당하는 경우 필수로 선택해야 합니다.'
							required
							error={
								errors.enforcements && touched.enforcements ? (errors.enforcements as string) : null
							}
						>
							<Selects
								options={Object.entries(botEnforcements)
									.filter(([k]) => k === 'NONE' || !values.enforcements.includes('NONE'))
									.map(([k, v]) => ({
										label: v.label,
										value: k,
									}))}
								handleChange={(values) => {
									if (values.some((i) => i.value === 'NONE')) {
										setFieldValue('enforcements', ['NONE'])
									} else {
										setFieldValue(
											'enforcements',
											values.map((v) => v.value)
										)
									}
								}}
								handleTouch={() => setFieldTouched('enforcements', true)}
								values={values.enforcements ?? ([] as string[])}
								setValues={(values) => {
									if (values.includes('NONE')) {
										setFieldValue('enforcements', ['NONE'])
									} else {
										setFieldValue('enforcements', values)
									}
								}}
							/>
						</Label>
						<Divider />
						<p className='mb-5 mt-2 text-base'>
							<span className='font-semibold text-red-500'> *</span> = 필수 항목
						</p>
						<Button type='submit' onClick={() => window.scrollTo({ top: 0 })}>
							<>
								<i className='far fa-save' /> 저장
							</>
						</Button>
					</Form>
				)}
			</Formik>
			{(checkUserFlag(user.flags, 'staff') || (bot.owners as User[])[0].id === user.id) && (
				<div className='py-4'>
					<Divider />
					<h2 className='pb-2 text-2xl font-semibold'>위험구역</h2>
					<Segment>
						<div className='items-center lg:flex'>
							<div className='grow py-1'>
								<h3 className='text-lg font-semibold'>관리자 수정</h3>
								<p className='text-gray-400'>봇의 관리자를 추가하거나 삭제합니다.</p>
							</div>
							<Button
								onClick={() => setAdminModal(true)}
								className='lg:w-1/8 h-10 bg-red-500 text-white hover:opacity-80'
							>
								<i className='fas fa-user-cog' /> 관리자 수정
							</Button>
							<Modal
								full
								header='관리자 수정'
								isOpen={adminModal}
								dark={theme === 'dark'}
								onClose={() => setAdminModal(false)}
								closeIcon
							>
								<Formik
									initialValues={{ owners: bot.owners as User[], id: '', _captcha: '' }}
									onSubmit={async (v) => {
										const res = await Fetch(`/bots/${bot.id}/owners`, {
											method: 'PATCH',
											body: JSON.stringify({
												_captcha: v._captcha,
												_csrf: csrfToken,
												owners: v.owners.map((el) => el.id),
											}),
										})
										if (res.code === 200) {
											alert('성공적으로 수정했습니다.')
											router.push(makeBotURL(bot))
										} else {
											alert(res.message)
											setAdminModal(false)
										}
									}}
								>
									{({ values, setFieldValue }) => (
										<Form>
											<Message type='warning'>
												<p>
													소유자는 삭제할 수 없습니다. 소유권을 이전하고 싶으시다면 소유권 이전을
													사용해주세요.
												</p>
											</Message>
											<div className='py-4'>
												<h2 className='text-md my-1'>이전하실 유저 ID를 입력해주세요.</h2>
												<div className='flex flex-wrap'>
													{(values.owners as User[]).map((el, n) => (
														<Tag
															className='flex items-center'
															text={
																<>
																	<DiscordAvatar
																		userID={el.id}
																		size={128}
																		hash={el.avatar}
																		className='mr-1 h-6 w-6 rounded-full'
																	/>{' '}
																	{el.tag === '0'
																		? `${el.globalName} (@${el.username})`
																		: `${el.username}#${el.tag}`}
																	{n !== 0 && (
																		<button
																			className='ml-0.5 hover:text-red-500'
																			onClick={() => {
																				setFieldValue(
																					'owners',
																					(() => {
																						const arr = [...values.owners]
																						arr.splice(n, 1)
																						return arr
																					})()
																				)
																			}}
																		>
																			<i className='fas fa-times' />
																		</button>
																	)}
																</>
															}
															key={el.id}
														/>
													))}
												</div>
												<div className='flex'>
													<div className='grow pr-2'>
														<Input name='id' placeholder='추가할 유저 ID' />
													</div>
													<Button
														className='w-16 bg-discord-blurple'
														onClick={async () => {
															if (values.owners.find((el) => el.id === values.id))
																return alert('이미 존재하는 유저입니다.')
															const user = await getUser(values.id)
															const arr = [...values.owners]
															if (!user) return alert('올바르지 않은 유저입니다.')
															else {
																arr.push(user)
																setFieldValue('owners', arr)
																setFieldValue('id', '')
															}
														}}
													>
														<i className='fas fa-user-plus text-white' />
													</Button>
												</div>
											</div>
											<Captcha
												dark={theme === 'dark'}
												onVerify={(k) => setFieldValue('_captcha', k)}
											/>
											<Button
												disabled={!values._captcha}
												className={`mt-2 bg-red-500 text-white ${
													!values._captcha ? 'opacity-80' : 'hover:opacity-80'
												}`}
												type='submit'
											>
												<i className='fas fa-save text-sm' /> 저장
											</Button>
										</Form>
									)}
								</Formik>
							</Modal>
						</div>
						<Divider />
						<div className='items-center lg:flex'>
							<div className='grow py-1'>
								<h3 className='text-lg font-semibold'>소유권 이전</h3>
								<p className='text-gray-400'>
									봇의 소유권을 이전합니다. 소유권을 이전하게 되면 소유권을 잃게 됩니다.
								</p>
							</div>
							<Button
								onClick={() => setTransferModal(true)}
								className='lg:w-1/8 h-10 bg-red-500 text-white hover:opacity-80'
							>
								<i className='fas fa-exchange-alt' /> 소유권 이전
							</Button>
							<Modal
								full
								header={`${bot.name} 소유권 이전하기`}
								isOpen={transferModal}
								dark={theme === 'dark'}
								onClose={() => setTransferModal(false)}
								closeIcon
							>
								<Formik
									initialValues={{ ownerID: '', name: '', _captcha: '' }}
									onSubmit={async (v) => {
										const res = await Fetch(`/bots/${bot.id}/owners`, {
											method: 'PATCH',
											body: JSON.stringify({
												_captcha: v._captcha,
												_csrf: csrfToken,
												owners: [v.ownerID],
											}),
										})
										if (res.code === 200) {
											alert('성공적으로 소유권을 이전했습니다.')
											router.push('/')
										} else {
											alert(res.message)
											setTransferModal(false)
										}
									}}
								>
									{({ values, setFieldValue }) => (
										<Form>
											<Message type='warning'>
												<h2 className='text-2xl font-bold'>주의해주세요!</h2>
												<p>
													봇의 소유권을 이전하게 되면 봇의 소유자 권한을 이전하게 되며, 본인을
													포함한 모든 관리자가 해당 봇에 대한 권한을 잃게됩니다.
												</p>
											</Message>
											<div className='py-4'>
												<h2 className='text-md my-1'>이전하실 유저 ID를 입력해주세요.</h2>
												<Input name='ownerID' placeholder='이전할 유저 ID' />
												<Divider />
												<h2 className='text-md my-1'>
													계속 하시려면 <strong>{bot.name}</strong>
													{getJosaPicker('을')(bot.name)} 입력해주세요.
												</h2>
												<Input name='name' placeholder={bot.name} />
											</div>
											<Captcha
												dark={theme === 'dark'}
												onVerify={(k) => setFieldValue('_captcha', k)}
											/>
											<Button
												disabled={!values.ownerID || values.name !== bot.name || !values._captcha}
												className={`mt-4 bg-red-500 text-white ${
													!values.ownerID || values.name !== bot.name || !values._captcha
														? 'opacity-80'
														: 'hover:opacity-80'
												}`}
												type='submit'
											>
												<i className='fas fa-exchange-alt' /> 소유권 이전
											</Button>
										</Form>
									)}
								</Formik>
							</Modal>
						</div>
						<Divider />
						<div className='items-center lg:flex'>
							<div className='grow py-1'>
								<h3 className='text-lg font-semibold'>봇 삭제하기</h3>
								<p className='text-gray-400'>봇을 삭제하게 되면 되돌릴 수 없습니다.</p>
							</div>
							<Button
								onClick={() => setDeleteModal(true)}
								className='lg:w-1/8 h-10 bg-red-500 text-white hover:opacity-80'
							>
								<i className='fas fa-trash' /> 봇 삭제하기
							</Button>
							<Modal
								full
								header={`${bot.name} 삭제하기`}
								isOpen={deleteModal}
								dark={theme === 'dark'}
								onClose={() => setDeleteModal(false)}
								closeIcon
							>
								<Formik
									initialValues={{ name: '', _captcha: '', _csrf: csrfToken }}
									onSubmit={async (v) => {
										const res = await Fetch(`/bots/${bot.id}`, {
											method: 'DELETE',
											body: JSON.stringify(v),
										})
										if (res.code === 200) {
											alert('성공적으로 삭제하였습니다.')
											redirectTo(router, '/')
										} else alert(res.message)
									}}
								>
									{({ values, setFieldValue }) => (
										<Form>
											<Message type='warning'>
												<p>
													봇을 삭제하게 되면 되돌릴 수 없습니다.
													<br />
													하트 수를 포함한 모든 봇 정보가 영구적으로 삭제됩니다.
												</p>
												<p>
													계속 하시려면 봇의 이름 <strong>{bot.name}</strong>
													{getJosaPicker('을')(bot.name)} 입력해주세요.
												</p>
											</Message>
											<div className='py-4'>
												<Input name='name' placeholder={bot.name} />
											</div>
											<Captcha
												dark={theme === 'dark'}
												onVerify={(k) => setFieldValue('_captcha', k)}
											/>
											<Button
												disabled={values.name !== bot.name || !values._captcha}
												className={`mt-4 bg-red-500 text-white ${
													values.name !== bot.name || !values._captcha
														? 'opacity-80'
														: 'hover:opacity-80'
												}`}
												type='submit'
											>
												<i className='fas fa-trash' /> 삭제
											</Button>
										</Form>
									)}
								</Formik>
							</Modal>
						</div>
					</Segment>
				</div>
			)}
			{checkUserFlag(user.flags, 'staff') && (
				<div className='py-4'>
					<Divider />
					<h2 className='pb-2 text-2xl font-semibold'>TEAM 구역</h2>
					<p className='mb-3 text-gray-400'>TEAM에게만 표시되는 설정입니다.</p>
					<Segment>
						<div className='items-center lg:flex'>
							<div className='grow py-1'>
								<h3 className='text-lg font-semibold'>상태 변경</h3>
								<p className='text-gray-400'>
									봇의 상태를 변경합니다. 현재 상태: {manageableStates[state] ?? state}
								</p>
							</div>
							<div className='py-1 lg:mr-2 lg:w-1/4'>
								<Select
									options={Object.entries(manageableStates).map(([value, label]) => ({
										value,
										label,
									}))}
									handleChange={({ value }) => setSelectedState(value)}
									handleTouch={() => null}
									value={
										manageableStates[state] && { value: state, label: manageableStates[state] }
									}
								/>
							</div>
							<Button
								disabled={selectedState === state}
								onClick={async () => {
									const res = await Fetch(`/management/bots/${bot.id}/state`, {
										method: 'PATCH',
										body: JSON.stringify({ state: selectedState, _csrf: csrfToken }),
									})
									if (res.code === 200) {
										setState(selectedState)
										alert('상태를 변경했습니다.')
									} else alert(res.message)
								}}
								className={`lg:w-1/8 h-10 bg-red-500 text-white ${
									selectedState === state ? 'opacity-80' : 'hover:opacity-80'
								}`}
							>
								<i className='far fa-save' /> 저장
							</Button>
						</div>
						<Divider />
						<div className='items-center lg:flex'>
							<div className='grow py-1'>
								<h3 className='text-lg font-semibold'>플래그 변경</h3>
								<p className='text-gray-400'>봇에 부여된 플래그를 변경합니다.</p>
							</div>
							<div className='py-1 lg:mr-2 lg:w-1/2'>
								<Selects
									options={Object.entries(manageableBotFlags).map(([value, description]) => ({
										value,
										label: value,
										description,
									}))}
									handleChange={(value) => setSelectedFlags(value.map((v) => v.value))}
									handleTouch={() => null}
									values={selectedFlags}
									setValues={setSelectedFlags}
								/>
							</div>
							<Button disabled={selectedFlags.length === 0} onClick={() => setSelectedFlags([])}>
								<i className='fas fa-times' /> 모두 지우기
							</Button>
							<Button
								disabled={!flagsChanged}
								onClick={async () => {
									const res = await Fetch(`/management/bots/${bot.id}/flags`, {
										method: 'PATCH',
										body: JSON.stringify({ flags: selectedFlags, _csrf: csrfToken }),
									})
									if (res.code === 200) {
										setFlags(selectedFlags)
										alert('플래그를 변경했습니다.')
									} else alert(res.message)
								}}
								className={`lg:w-1/8 h-10 bg-red-500 text-white ${
									flagsChanged ? 'hover:opacity-80' : 'opacity-80'
								}`}
							>
								<i className='far fa-save' /> 저장
							</Button>
						</div>
						<Divider />
						<div className='items-center lg:flex'>
							<div className='grow py-1'>
								<h3 className='text-lg font-semibold'>서버 수 · 샤드 수 제한 해제</h3>
								<p className='text-gray-400'>
									봇은 서버 수 1만·100만, 샤드 수 200의 제한을 스스로 넘길 수 없습니다. 해제하면 해당
									값으로 저장됩니다.
								</p>
							</div>
							{Object.entries(botStatLimits).map(([limit, { field, value, label }]) => (
								<Button
									key={limit}
									disabled={stats[field] >= value}
									onClick={async () => {
										const res = await Fetch(`/management/bots/${bot.id}/limit`, {
											method: 'PATCH',
											body: JSON.stringify({ limit, _csrf: csrfToken }),
										})
										if (res.code === 200) {
											setStats({ ...stats, [field]: value })
											alert('제한을 해제했습니다.')
										} else alert(res.message)
									}}
									className={`h-10 bg-red-500 text-white ${
										stats[field] >= value ? 'opacity-80' : 'hover:opacity-80'
									}`}
								>
									<i className='fas fa-unlock' /> {label}
								</Button>
							))}
						</div>
					</Segment>
				</div>
			)}
		</Container>
	)
}

export const getServerSideProps = async (ctx: Context) => {
	const parsed = parseCookie(ctx.req)
	const user = await get.Authorization(parsed?.token)
	const bot = await get.bot.load(ctx.query.id)
	const spec = await get.botSpec(bot?.id || '', user || '')
	return {
		props: {
			bot: { ...bot, banner: spec?.banner || null, bg: spec?.bg || null },
			user: await get.user.load(user || ''),
			csrfToken: getToken(ctx.req, ctx.res),
		},
	}
}

interface ManageBotProps {
	bot: Bot
	user: User
	csrfToken: string
	theme: Theme
}

interface Context extends NextPageContext {
	query: Query
}

interface Query extends ParsedUrlQuery {
	id: string
}

export default ManageBotPage
