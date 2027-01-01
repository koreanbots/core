import { GetStaticProps, NextPage } from 'next'
import dynamic from 'next/dynamic'

import { getGithubFileContent } from '@utils/Github'
import { Theme } from '@types'

const Docs = dynamic(() => import('@components/Docs'))
const Markdown = dynamic(() => import('@components/Markdown'))

const Privacy: NextPage<PrivacyProps> = ({ content, theme }) => {
	return (
		<Docs header='개인정보취급방침' description='저희가 개인정보를 취급하는 방침입니다.'>
			<Markdown text={content} theme={theme} />
		</Docs>
	)
}

export const getStaticProps: GetStaticProps<Pick<PrivacyProps, 'content'>> = async () => {
	const content = await getGithubFileContent('koreanbots', 'terms', 'privacy-policy.md')
	return {
		props: {
			content,
		},
	}
}

interface PrivacyProps {
	content: string
	theme: Theme
}

export default Privacy
