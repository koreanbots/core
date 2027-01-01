import { FunctionComponent } from 'react'
import MarkdownView from 'react-showdown'
import sanitizeHtml from 'sanitize-html'
import * as Emoji from 'node-emoji'

import { anchorHeader, customEmoji, twemoji } from '@utils/Tools'
import ExternalLinkWithWarn from '@components/ExternalLinkWithWarn'
import { Theme } from '@types'

const Markdown: React.FC<MarkdownProps> = ({
	text,
	options = {},
	allowedTag = [],
	components = {},
	theme = 'system',
}) => {
	return (
		<div className='markdown-body w-full'>
			<MarkdownView
				markdown={Emoji.emojify(text)}
				extensions={[twemoji, customEmoji, anchorHeader]}
				options={{
					openLinksInNewWindow: true,
					underline: true,
					omitExtraWLInCodeBlocks: true,
					// literalMidWordUnderscores: true,
					simplifiedAutoLink: true,
					tables: true,
					strikethrough: true,
					smoothLivePreview: true,
					tasklists: true,
					ghCompatibleHeaderId: true,
					encodeEmails: true,
					...options,
				}}
				components={{
					a: (props) => <ExternalLinkWithWarn theme={theme} {...props} />,
					...components,
				}}
				sanitizeHtml={(html) =>
					sanitizeHtml(html, {
						allowedTags: [
							'addr',
							'address',
							'article',
							'aside',
							'h1',
							'h2',
							'h3',
							'h4',
							'h5',
							'h6',
							'section',
							'blockquote',
							'dd',
							'div',
							'dl',
							'dt',
							'hr',
							'li',
							'ol',
							'p',
							'pre',
							'ul',
							'a',
							'abbr',
							'b',
							'bdi',
							'bdo',
							'br',
							'cite',
							'code',
							'data',
							'dfn',
							'em',
							'i',
							'kbd',
							'mark',
							'q',
							'rb',
							'rp',
							'rt',
							'rtc',
							'ruby',
							's',
							'samp',
							'small',
							'span',
							'strong',
							'sub',
							'sup',
							'time',
							'u',
							'var',
							'wbr',
							'caption',
							'col',
							'colgroup',
							'table',
							'tbody',
							'td',
							'tfoot',
							'th',
							'thead',
							'tr',
							'del',
							'ins',
							'img',
							'svg',
							'path',
							'input',
							...allowedTag,
						],
						allowedAttributes: {
							'*': ['align', 'style', 'title', 'aria-label', 'class'],
							a: ['href', 'target'],
							svg: ['fill', 'viewBox', 'width', 'height'],
							path: ['fill', 'fill-rule', 'd'],
							img: ['src', 'alt', 'width', 'height', 'loading'],
							th: ['colspan', 'rowspan', 'scope'],
							td: ['colspan', 'rowspan'],
							h1: ['id'],
							h2: ['id'],
							h3: ['id'],
							h4: ['id'],
							h5: ['id'],
							h6: ['id'],
							message: ['type'],
						},
						// allowedAttributes: false,
						allowedClasses: {
							'*': ['align-middle'],
							a: ['anchor', 'mr-1'],
							svg: ['octicon-link'],
							img: ['emoji', 'special'],
						},
						allowedStyles: {},
					})
				}
			/>
		</div>
	)
}

interface MarkdownProps {
	text: string
	options?: {
		[key: string]: boolean
	}
	allowedTag?: string[]
	components?: Record<string, FunctionComponent>
	theme?: Theme
}

export default Markdown
