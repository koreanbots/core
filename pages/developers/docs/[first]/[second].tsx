import { NextPage } from 'next'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import dynamic from 'next/dynamic'
import { lstat, readdir, readFile } from 'fs/promises'
import { join } from 'path'

import { DocsData, Theme } from '@types'

import NotFound from 'pages/404'
import Message from '@components/Message'

const DeveloperLayout = dynamic(() => import('@components/DeveloperLayout'))
const Markdown = dynamic(() => import('@components/Markdown'))

const docsDir = './api-docs/docs'
const Docs: NextPage<DocsProps> = ({ docs, theme }) => {
	const router = useRouter()
	const first = (router.query.first as string)?.normalize('NFC')
	const second = (router.query.second as string)?.normalize('NFC')
	const [document, setDoc] = useState<DocsData>(null)
	useEffect(() => {
		if (!first) return
		let res = docs?.find((el) => el.name === first)
		if (second) res = res?.list?.find((el) => el.name === second)
		setDoc(res || { name: 'Not Found' })
		setTimeout(highlightBlocks, 100)
	}, [docs, first, second])

	useEffect(() => highlightBlocks, [document])

	useEffect(() => {
		if (!document?.text || !window.location.hash) return
		const id = decodeURIComponent(window.location.hash.slice(1))
		const timer = setInterval(() => {
			const heading = window.document.getElementById(id)
			if (!heading) return
			clearInterval(timer)
			heading.scrollIntoView()
		}, 100)
		const timeout = setTimeout(() => clearInterval(timer), 5000)
		return () => {
			clearInterval(timer)
			clearTimeout(timeout)
		}
	}, [document])

	if (document?.name === 'Not Found') return <NotFound />
	return (
		<DeveloperLayout enabled='docs' docs={docs} currentDoc={second || first}>
			<div className='px-2 [&_[id]]:scroll-mt-20'>
				{!document ? (
					''
				) : (
					<Markdown
						text={document.text}
						options={{ openLinksInNewWindow: false }}
						components={{ message: Message, code }}
						allowedTag={['message']}
						theme={theme}
					/>
				)}
			</div>
		</DeveloperLayout>
	)
}

export async function getStaticPaths() {
	return {
		paths: [],
		fallback: true,
	}
}

export async function getStaticProps() {
	const docs = (
		await Promise.all(
			(await readdir(docsDir)).map(async (el) => {
				const isDir = (await lstat(join(docsDir, el))).isDirectory()
				if (!isDir) {
					return {
						name: el.normalize('NFC').split('.').slice(0, -1).join('.'),
						text: (await readFile(join(docsDir, el))).toString(),
					}
				} else {
					return {
						name: el.normalize('NFC'),
						list: await Promise.all(
							(await readdir(join(docsDir, el))).map(async (e) => {
								return {
									name: e.normalize('NFC').split('.').slice(0, -1).join('.'),
									text: (await readFile(join(docsDir, el, e))).toString(),
								}
							})
						),
					}
				}
			})
		)
	).sort((a, b) => {
		if ('list' in b && 'text' in a) return -1
		return a.name.localeCompare(b.name)
	})

	return {
		props: { docs },
	}
}

function code({ children }: { children: string }): JSX.Element {
	const methods = {
		get: 'text-emerald-400',
		post: 'text-amber-400',
		put: 'text-blue-500',
		patch: 'text-amber-400',
		delete: 'text-red-500',
	}
	return <code className={`${methods[String(children).toLowerCase()]}`}>{children}</code>
}
function highlightBlocks() {
	const nodes = window.document.querySelectorAll('pre code')
	nodes.forEach((el) => {
		window.hljs.highlightBlock(el)
	})
}
interface DocsProps {
	docs: DocsData[]
	theme: Theme
}

export default Docs
