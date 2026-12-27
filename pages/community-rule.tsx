import { GetStaticProps, NextPage } from 'next'
import dynamic from 'next/dynamic'

import { getGithubFileContent } from '@utils/Github'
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
	const content = await getGithubFileContent('koreanbots', 'terms', 'community-rule.md')
	return {
		props: {
			content,
		},
	}
}

export default CommunityRule
