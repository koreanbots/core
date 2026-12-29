import * as Yup from 'yup'
import YupKorean from 'yup-locales-ko'
import { ListType } from '@types'
import {
	botCategories,
	botEnforcements,
	botStatLimits,
	library,
	reportCats,
	serverReportCats,
	reservedVanityBypass,
	serverCategories,
	manageableBotFlags,
	manageableServerFlags,
	manageableStates,
	manageableUserFlags,
} from '@utils/Constants'
import { HTTPProtocol, ID, Prefix, reservedVanity, Url, Vanity } from '@utils/Regex'

Yup.setLocale(YupKorean)
Yup.addMethod(Yup.array, 'unique', function (message, mapper = (a) => a) {
	return this.test('unique', message || 'array must be unique', function (list) {
		return list.length === new Set(list.map(mapper)).size
	})
})

export const botListArgumentSchema: Yup.SchemaOf<botListArgument> = Yup.object({
	type: Yup.mixed().oneOf(['VOTE', 'TRUSTED', 'NEW', 'PARTNERED', 'CATEGORY', 'SEARCH']).required(),
	page: Yup.number().positive().integer().notRequired().default(1),
	query: Yup.string().notRequired(),
})

export interface botListArgument {
	type: ListType
	page?: number
	query?: string
}

export const ImageOptionsSchema: Yup.SchemaOf<ImageOptions> = Yup.object({
	id: Yup.string().required(),
	ext: Yup.mixed<ext>().oneOf(['webp', 'png', 'gif']).required(),
	size: Yup.mixed<ImageSize>().oneOf(['128', '256', '512']).required(),
})

interface ImageOptions {
	id: string
	ext: ext
	size: ImageSize
}

type ext = 'webp' | 'png' | 'gif'
type ImageSize = '128' | '256' | '512'

export const WidgetOptionsSchema: Yup.SchemaOf<WidgetOptions> = Yup.object({
	id: Yup.string().required(),
	ext: Yup.mixed<widgetExt>().oneOf(['svg']).required(),
	type: Yup.mixed<widgetType>().oneOf(['votes', 'servers', 'status']).required(),
	scale: Yup.number().positive().min(0.5).max(3).required(),
	style: Yup.mixed<'flat' | 'classic'>().oneOf(['flat', 'classic']).default('flat'),
	icon: Yup.boolean().default(true),
})

interface WidgetOptions {
	id: string
	ext: widgetExt
	type: widgetType
	scale: number
	style: 'flat' | 'classic'
	icon: boolean
}

type widgetType = 'votes' | 'servers' | 'status'
type widgetExt = 'svg'

export const ServerWidgetOptionsSchema: Yup.SchemaOf<ServerWidgetOptions> = Yup.object({
	id: Yup.string().required(),
	ext: Yup.mixed<widgetExt>().oneOf(['svg']).required(),
	type: Yup.mixed<serverWidgetType>().oneOf(['votes', 'members', 'boost']).required(),
	scale: Yup.number().positive().min(0.5).max(3).required(),
	style: Yup.mixed<'flat' | 'classic'>().oneOf(['flat', 'classic']).default('flat'),
	icon: Yup.boolean().default(true),
})

interface ServerWidgetOptions {
	id: string
	ext: widgetExt
	type: serverWidgetType
	scale: number
	style: 'flat' | 'classic'
	icon: boolean
}

type serverWidgetType = 'votes' | 'members' | 'boost'
export const PageCount = Yup.number().integer().positive().required()

export const OauthCallbackSchema: Yup.SchemaOf<OauthCallback> = Yup.object({
	code: Yup.string().required(),
})

export const botCategoryListArgumentSchema: Yup.SchemaOf<botCategoryListArgument> = Yup.object({
	page: PageCount,
	category: Yup.mixed().oneOf(botCategories).required(),
})

interface botCategoryListArgument {
	page: number
	category: string
}

export const serverCategoryListArgumentSchema: Yup.SchemaOf<serverCategoryListArgument> =
	Yup.object({
		page: PageCount,
		category: Yup.mixed().oneOf(serverCategories).required(),
	})

interface serverCategoryListArgument {
	page: number
	category: string
}

interface OauthCallback {
	code: string
}

export const SearchQuerySchema: Yup.SchemaOf<SearchQuery> = Yup.object({
	q: Yup.string()
		.min(2, '최소 2글자 이상 입력해주세요.')
		.max(50)
		.required('검색어를 입력해주세요.')
		.label('검색어'),
	page: Yup.number().positive().integer().notRequired().default(1).label('페이지'),
	priority: Yup.mixed().oneOf(['bot', 'server']).notRequired(),
})

interface SearchQuery {
	q: string
	page: number
	priority?: 'bot' | 'server'
}

export const AddBotSubmitSchema: Yup.SchemaOf<AddBotSubmit> = Yup.object({
	agree: Yup.boolean()
		.oneOf([true], '상단의 체크박스를 클릭해주세요.')
		.required('상단의 체크박스를 클릭해주세요.'),
	id: Yup.string().matches(ID, '올바른 봇 ID를 입력해주세요.').required('봇 ID는 필수 항목입니다.'),
	prefix: Yup.string()
		.matches(Prefix, '접두사는 띄어쓰기로 시작할 수 없습니다.')
		.min(1, '접두사는 최소 1자여야합니다.')
		.max(32, '접두사는 최대 32자까지만 가능합니다.')
		.required('접두사는 필수 항목입니다.'),
	library: Yup.string().oneOf(library).required('라이브러리는 필수 항목입니다.'),
	website: Yup.string()
		.matches(HTTPProtocol, 'http:// 또는 https:// 로 시작해야합니다.')
		.matches(Url, '올바른 웹사이트 URL을 입력해주세요.')
		.max(64, 'URL은 최대 64자까지만 가능합니다.')
		.nullable(),
	url: Yup.string()
		.matches(HTTPProtocol, 'http:// 또는 https:// 로 시작해야합니다.')
		.matches(Url, '올바른 초대링크 URL을 입력해주세요.')
		.max(612, 'URL은 최대 612자까지만 가능합니다.')
		.nullable(),
	git: Yup.string()
		.matches(HTTPProtocol, 'http:// 또는 https:// 로 시작해야합니다.')
		.matches(Url, '올바른 깃 URL을 입력해주세요.')
		.max(64, 'URL은 최대 64자까지만 가능합니다.')
		.nullable(),
	discord: Yup.string()
		.matches(Vanity, '디스코드 초대코드 형식을 지켜주세요.')
		.min(2, '지원 디스코드는 최소 2자여야합니다.')
		.max(32, '지원 디스코드는 최대 32자까지만 가능합니다.')
		.nullable(),
	category: Yup.array(Yup.string().oneOf(botCategories))
		.min(1, '최소 한 개의 카테고리를 선택해주세요.')
		.unique('카테고리는 중복될 수 없습니다.')
		.required('카테고리는 필수 항목입니다.'),
	intro: Yup.string()
		.min(2, '봇 소개는 최소 2자여야합니다.')
		.max(60, '봇 소개는 최대 60자여야합니다.')
		.required('봇 소개는 필수 항목입니다.'),
	desc: Yup.string()
		.min(100, '봇 설명은 최소 100자여야합니다.')
		.max(1500, '봇 설명은 최대 1500자여야합니다.')
		.required('봇 설명은 필수 항목입니다.'),
	enforcements: Yup.array(Yup.string().oneOf(Object.keys(botEnforcements)))
		.min(1, '최소 한 개의 선택지를 선택해주세요.')
		.unique('선택지는 중복될 수 없습니다.')
		.required('강제사항 명시는 필수 선택사항입니다.'),
	_csrf: Yup.string().required(),
	_captcha: Yup.string().required(),
})

export interface AddBotSubmit {
	agree: boolean
	id: string
	prefix: string
	library: string
	website?: string
	url?: string
	git?: string
	discord?: string
	category: string | string[]
	intro: string
	desc: string
	enforcements: string[]
	_csrf: string
	_captcha: string
}

export const AddServerSubmitSchema: Yup.SchemaOf<AddServerSubmit> = Yup.object({
	agree: Yup.boolean()
		.oneOf([true], '상단의 체크박스를 클릭해주세요.')
		.required('상단의 체크박스를 클릭해주세요.'),
	invite: Yup.string()
		.matches(Vanity, '디스코드 초대코드 형식을 지켜주세요.')
		.min(2, '초대코드는 최소 2자여야합니다.')
		.max(32, '초대코드는 최대 32자까지만 가능합니다.')
		.required('초대코드는 필수 항목입니다.'),
	category: Yup.array(Yup.string().oneOf(serverCategories))
		.min(1, '최소 한 개의 카테고리를 선택해주세요.')
		.unique('카테고리는 중복될 수 없습니다.')
		.required('카테고리는 필수 항목입니다.'),
	intro: Yup.string()
		.min(2, '서버 소개는 최소 2자여야합니다.')
		.max(60, '서버 소개는 최대 60자여야합니다.')
		.required('서버 소개는 필수 항목입니다.'),
	desc: Yup.string()
		.min(100, '서버 설명은 최소 100자여야합니다.')
		.max(1500, '서버 설명은 최대 1500자여야합니다.')
		.required('서버 설명은 필수 항목입니다.'),
	_csrf: Yup.string().required(),
	_captcha: Yup.string().required(),
})
export interface AddServerSubmit {
	agree: boolean
	invite: string
	category: string[]
	intro: string
	desc: string
	_csrf: string
	_captcha: string
}

export const BotStatUpdateSchema: Yup.SchemaOf<BotStatUpdate> = Yup.object({
	servers: Yup.number()
		.positive('서버 수는 양수여야합니다.')
		.integer('서버 수는 정수여야합니다.')
		.max(1000000000000)
		.nullable(),
	shards: Yup.number()
		.positive('샤드 수는 양수여야합니다.')
		.integer('샤드 수는 정수여야합니다.')
		.max(10000)
		.nullable(),
})

export interface BotStatUpdate {
	servers: number
	shards: number
}

function getReportSchema(categories: string[]): Yup.SchemaOf<Report> {
	return Yup.object({
		category: Yup.mixed()
			.oneOf(categories, '신고 구분은 필수 항목입니다.')
			.required('신고 구분은 필수 항목입니다.'),
		description: Yup.string()
			.min(100, '최소 100자여야합니다.')
			.max(1500, '1500자 이하로 입력해주세요.')
			.required('설명은 필수 항목입니다.'),
		_csrf: Yup.string(),
	})
}

export const ReportSchema = getReportSchema(reportCats)
export const ServerReportSchema = getReportSchema(serverReportCats)

export interface Report {
	category: string
	description: string
	_csrf: string
}

export function getManageBotSchema(perkAvailable = false) {
	const common = {
		prefix: Yup.string()
			.matches(Prefix, '접두사는 띄어쓰기로 시작할 수 없습니다.')
			.min(1, '접두사는 최소 1자여야합니다.')
			.max(32, '접두사는 최대 32자까지만 가능합니다.')
			.required('접두사는 필수 항목입니다.'),
		library: Yup.string().oneOf(library).required('라이브러리는 필수 항목입니다.'),
		website: Yup.string()
			.matches(HTTPProtocol, 'http:// 또는 https:// 로 시작해야합니다.')
			.matches(Url, '올바른 웹사이트 URL을 입력해주세요.')
			.max(64, 'URL은 최대 64자까지만 가능합니다.')
			.nullable(),
		url: Yup.string()
			.matches(HTTPProtocol, 'http:// 또는 https:// 로 시작해야합니다.')
			.matches(Url, '올바른 초대링크 URL을 입력해주세요.')
			.max(612, 'URL은 최대 612자까지만 가능합니다.')
			.nullable(),
		git: Yup.string()
			.matches(HTTPProtocol, 'http:// 또는 https:// 로 시작해야합니다.')
			.matches(Url, '올바른 깃 URL을 입력해주세요.')
			.max(64, 'URL은 최대 64자까지만 가능합니다.')
			.nullable(),
		discord: Yup.string()
			.matches(Vanity, '디스코드 초대코드 형식을 지켜주세요.')
			.min(2, '지원 디스코드는 최소 2자여야합니다.')
			.max(32, '지원 디스코드는 최대 32자까지만 가능합니다.')
			.nullable(),
		category: Yup.array(Yup.string().oneOf(botCategories))
			.min(1, '최소 한 개의 카테고리를 선택해주세요.')
			.unique('카테고리는 중복될 수 없습니다.')
			.required('카테고리는 필수 항목입니다.'),
		intro: Yup.string()
			.min(2, '봇 소개는 최소 2자여야합니다.')
			.max(60, '봇 소개는 최대 60자여야합니다.')
			.required('봇 소개는 필수 항목입니다.'),
		desc: Yup.string()
			.min(100, '봇 설명은 최소 100자여야합니다.')
			.max(1500, '봇 설명은 최대 1500자여야합니다.')
			.required('봇 설명은 필수 항목입니다.'),
		enforcements: Yup.array(Yup.string().oneOf(Object.keys(botEnforcements)))
			.min(1, '최소 한 개의 선택지를 선택해주세요.')
			.unique('선택지는 중복될 수 없습니다.')
			.required('강제사항 명시는 필수 선택사항입니다.'),
		_csrf: Yup.string().required(),
	}

	const perk = {
		vanity: Yup.string()
			.matches(Vanity, '커스텀 URL은 영문만 포함할 수 있습니다.')
			.when('id', {
				is: (id: string) => reservedVanityBypass.includes(id),
				then: Yup.string(),
				otherwise: Yup.string().matches(
					reservedVanity,
					'예약어가 포함되었거나 사용할 수 없는 커스텀 URL입니다.'
				),
			})
			.min(2, '커스텀 URL은 최소 2자여야합니다.')
			.max(32, '커스텀 URL은 최대 32자여야합니다.')
			.nullable(),
		banner: Yup.string()
			.matches(HTTPProtocol, 'http:// 또는 https:// 로 시작해야합니다.')
			.matches(Url, '올바른 배너 URL을 입력해주세요.')
			.max(612, 'URL은 최대 612자까지만 가능합니다.')
			.nullable(),
		bg: Yup.string()
			.matches(HTTPProtocol, 'http:// 또는 https:// 로 시작해야합니다.')
			.matches(Url, '올바른 배경 URL을 입력해주세요.')
			.max(612, 'URL은 최대 612자까지만 가능합니다.')
			.nullable(),
	}
	return Yup.object({
		...common,
		...(perkAvailable ? perk : {}),
	}) as Yup.SchemaOf<ManageBot>
}

export interface ManageBot {
	prefix: string
	library: string
	website: string
	url: string
	git: string
	discord: string
	category: string[]
	intro: string
	desc: string
	vanity: string
	banner: string
	enforcements: string[]
	bg: string
	_csrf: string
}

export const ManageServerSchema: Yup.SchemaOf<ManageServer> = Yup.object({
	invite: Yup.string()
		.matches(Vanity, '디스코드 초대코드 형식을 지켜주세요.')
		.min(2, '초대코드는 최소 2자여야합니다.')
		.max(32, '초대코드는 최대 32자까지만 가능합니다.')
		.required('초대코드는 필수 항목입니다.'),
	category: Yup.array(Yup.string().oneOf(serverCategories))
		.min(1, '최소 한 개의 카테고리를 선택해주세요.')
		.unique('카테고리는 중복될 수 없습니다.')
		.required('카테고리는 필수 항목입니다.'),
	intro: Yup.string()
		.min(2, '서버 소개는 최소 2자여야합니다.')
		.max(60, '서버 소개는 최대 60자여야합니다.')
		.required('서버 소개는 필수 항목입니다.'),
	desc: Yup.string()
		.min(100, '서버 설명은 최소 100자여야합니다.')
		.max(1500, '서버 설명은 최대 1500자여야합니다.')
		.required('서버 설명은 필수 항목입니다.'),
	_csrf: Yup.string().required(),
})

export interface ManageServer {
	invite: string
	category: string[]
	intro: string
	desc: string
	_csrf: string
}

export const CsrfCaptchaSchema: Yup.SchemaOf<CsrfCaptcha> = Yup.object({
	_csrf: Yup.string().required(),
	_captcha: Yup.string().required(),
})

export interface CsrfCaptcha {
	_csrf: string
	_captcha: string
}

export const DeveloperBotSchema: Yup.SchemaOf<DeveloperBot> = Yup.object({
	webhookURL: Yup.string()
		.matches(HTTPProtocol, 'http:// 또는 https:// 로 시작해야합니다.')
		.matches(Url, '올바른 웹훅 URL을 입력해주세요.')
		.max(150, 'URL은 최대 150자까지만 가능합니다.')
		.nullable(),
	_csrf: Yup.string().required(),
})

export interface DeveloperBot {
	webhookURL: string | null
	_csrf: string
}

export const DeveloperServerSchema: Yup.SchemaOf<DeveloperServer> = Yup.object({
	webhookURL: Yup.string()
		.matches(HTTPProtocol, 'http:// 또는 https:// 로 시작해야합니다.')
		.matches(Url, '올바른 웹훅 URL을 입력해주세요.')
		.max(150, 'URL은 최대 150자까지만 가능합니다.')
		.nullable(),
	_csrf: Yup.string().required(),
})

export interface DeveloperServer {
	webhookURL: string | null
	_csrf: string
}

export const ResetTokenSchema: Yup.SchemaOf<ResetToken> = Yup.object({
	token: Yup.string().required(),
	_csrf: Yup.string().required(),
})

export const ResetBotTokenSchema = ResetTokenSchema

export interface ResetToken {
	token: string
	_csrf: string
}

export const EditBotOwnerSchema: Yup.SchemaOf<EditBotOwner> = Yup.object({
	owners: Yup.array(Yup.string())
		.min(1, '최소 한 명의 소유자는 입력해주세요.')
		.max(10, '소유자는 최대 10명까지만 가능합니다.')
		.unique('소유자 아이디는 중복될 수 없습니다.')
		.required('소유자는 필수 항목입니다.'),
	_csrf: Yup.string().required(),
	_captcha: Yup.string().required(),
})

export interface EditBotOwner {
	owners: string[]
	_csrf: string
	_captcha: string
}

export const ManageStateSchema: Yup.SchemaOf<ManageState> = Yup.object({
	state: Yup.string()
		.oneOf(Object.keys(manageableStates), '올바르지 않은 상태입니다.')
		.required('상태는 필수 항목입니다.'),
	_csrf: Yup.string().required(),
})

export interface ManageState {
	state: string
	_csrf: string
}

export const ManageBotLimitSchema: Yup.SchemaOf<ManageBotLimit> = Yup.object({
	limit: Yup.string()
		.oneOf(Object.keys(botStatLimits), '올바르지 않은 제한입니다.')
		.required('제한은 필수 항목입니다.'),
	_csrf: Yup.string().required(),
})

export interface ManageBotLimit {
	limit: string
	_csrf: string
}

function getManageFlagsSchema(flags: string[]): Yup.SchemaOf<ManageFlags> {
	return Yup.object({
		flags: Yup.array(Yup.string().oneOf(flags, '올바르지 않은 플래그입니다.'))
			.unique('플래그는 중복될 수 없습니다.')
			.required('플래그는 필수 항목입니다.'),
		_csrf: Yup.string().required(),
	})
}

export const ManageBotFlagsSchema = getManageFlagsSchema(Object.keys(manageableBotFlags))
export const ManageServerFlagsSchema = getManageFlagsSchema(Object.keys(manageableServerFlags))

export const ManageUserFlagsSchema = getManageFlagsSchema(Object.keys(manageableUserFlags))

export interface ManageFlags {
	flags: string[]
	_csrf: string
}

export default Yup
