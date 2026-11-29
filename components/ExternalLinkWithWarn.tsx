import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { trustedOrigins } from '@utils/Constants'

const Button = dynamic(() => import('@components/Button'))
const Modal = dynamic(() => import('@components/Modal'))
const Message = dynamic(() => import('@components/Message'))

const ExternalLinkWithWarn: React.FC<ExternalLinkWithWarnProps> = ({
	href,
	className,
	children,
	...props
}) => {
	const [openModal, setOpenModal] = useState<boolean>(false)
	const [dark, setDark] = useState(false)

	useEffect(() => {
		setDark(localStorage.theme === 'dark')
	}, [])

	const onLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
		const url = new URL(href, window.location.origin)

		if (
			!(url.protocol === 'http:' || url.protocol === 'https:') ||
			!(url.origin === window.location.origin ||
			trustedOrigins.map((domain) => url.hostname === domain).includes(true))
		) {
			e.preventDefault()
			setOpenModal(true)
		}
	}

	const onConfirm = () => {
		if (!href) return
		window.open(href, '_blank', 'noopener,noreferrer')
		setOpenModal(false)
	}

	return (
		<>
			<a href={href} className={className} {...props} onClick={onLinkClick}>
				{children}
			</a>
			<Modal
				header='외부 링크로 이동'
				isOpen={openModal}
				dark={dark}
				onClose={() => setOpenModal(false)}
			>
				<Message type='warning'>
					<h2 className='text-xl font-bold'>아래 링크로 이동할까요?</h2>
					<p>해당 링크는 한국 디스코드 리스트 공식 링크가 아닙니다.</p>
				</Message>
				<p className='my-2 break-all text-center text-gray-600 dark:text-gray-400'>{href}</p>
				<div className='flex flex-row'>
					<Button onClick={onConfirm}>이동</Button>
					<Button onClick={() => setOpenModal(false)}>취소</Button>
				</div>
			</Modal>
		</>
	)
}

type ExternalLinkWithWarnProps = React.AnchorHTMLAttributes<HTMLAnchorElement>

export default ExternalLinkWithWarn
