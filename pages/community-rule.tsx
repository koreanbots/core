import { GetStaticProps, NextPage } from 'next'
import dynamic from 'next/dynamic'

import { SpecialEndPoints } from '@utils/Constants'
import { Theme } from '@types'

const Docs = dynamic(() => import('@components/Docs'))
const Markdown = dynamic(() => import('@components/Markdown'))

const CommunityRule: NextPage<CommunityRuleProps> = ({ content, theme }) => {
	return (
		<Docs header='커뮤니티 규칙' description='한국 디스코드 리스트 커뮤니티 규칙입니다.'>
			<Markdown text={content} theme={theme} />
		</Docs>
	)
}

interface CommunityRuleProps {
	content: string
	theme: Theme
}

export const getStaticProps: GetStaticProps<Pick<CommunityRuleProps, 'content'>> = async () => {
	const res = await fetch(
		SpecialEndPoints.Github.Content('koreanbots', 'terms', 'community-rule.md')
	)
	const json = await res.json()
	return {
		props: {
			content: Buffer.from(json.content, 'base64').toString('utf-8'),
		},
	}
}

export default CommunityRule
