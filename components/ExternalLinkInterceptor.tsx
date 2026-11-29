import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { Theme } from '@types'
import { trustedOrigins } from '@utils/Constants'

const Button = dynamic(() => import('@components/Button'))
const Modal = dynamic(() => import('@components/Modal'))
const Message = dynamic(() => import('@components/Message'))

const ExternalLinkInterceptor: React.FC<ExternalLinkInterceptorProps> = ({ theme }) => {
	const [url, setUrl] = useState<string | null>(null)

	useEffect(() => {
		const handleGlobalClick = (e: MouseEvent) => {
			if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return

			if ((e.target as Element)?.closest('.adsbygoogle, [id^="google_ads"], [id^="aswift"]')) {
				return
			}

			const anchor = (e.target as Element)?.closest<HTMLAnchorElement>(
				'a[href]'
			)
			if (!anchor) return

			const isExternal =
				anchor.protocol.startsWith('http') && anchor.origin !== window.location.origin

			if (trustedOrigins.map((domain) => anchor.origin.endsWith(domain)).includes(true)) return

			if (isExternal) {
				e.preventDefault()
				setUrl(anchor.href)
			}
		}

		document.addEventListener('click', handleGlobalClick, { capture: true })
		return () => {
			document.removeEventListener('click', handleGlobalClick, { capture: true })
		}
	}, [])

	const onConfirm = () => {
		if (!url) return
		window.open(url, '_blank', 'noopener,noreferrer')
		setUrl(null)
	}

	return (
		<div>
			<Modal
				header='외부 링크로 이동'
				isOpen={!!url}
				dark={theme === 'dark'}
				onClose={() => setUrl(null)}
			>
				<Message type='warning'>
					<h2 className='text-xl font-bold'>아래 링크로 이동할까요?</h2>
					<p>해당 링크는 한국 디스코드 리스트 공식 링크가 아닙니다.</p>
				</Message>
				<p className='my-2 break-all text-center text-gray-600 dark:text-gray-400'>{url}</p>
				<div className='flex flex-row'>
					<Button onClick={onConfirm}>이동</Button>
					<Button onClick={() => setUrl(null)}>취소</Button>
				</div>
			</Modal>
		</div>
	)
}

interface ExternalLinkInterceptorProps {
	theme: Theme
}

export default ExternalLinkInterceptor
