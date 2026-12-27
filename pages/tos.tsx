import { GetStaticProps, NextPage } from 'next'
import dynamic from 'next/dynamic'

import { getGithubFileContent } from '@utils/Github'
import { Theme } from '@types'

const Docs = dynamic(() => import('@components/Docs'))
const Markdown = dynamic(() => import('@components/Markdown'))

const ToS: NextPage<ToSProps> = ({ content, theme }) => {
	return (
		<Docs
			header='서비스 이용약관'
			description='한국 디스코드 리스트의 서비스를 이용하실 때 지켜야하는 약관입니다.'
		>
			<Markdown text={content} theme={theme} />
		</Docs>
	)
}

interface ToSProps {
	content: string
	theme: Theme
}

export const getStaticProps: GetStaticProps<Pick<ToSProps, 'content'>> = async () => {
	const content = await getGithubFileContent('koreanbots', 'terms', 'tos.md')
	return {
		props: {
			content,
		},
	}
}

export default ToS
