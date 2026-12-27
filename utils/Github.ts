import { SpecialEndPoints } from './Constants'

/**
 * GitHub 저장소의 파일 내용을 가져옵니다.
 * GITHUB_TOKEN 환경 변수가 있으면 인증 요청을 보내 레이트 리밋(비인증 시 IP당 60회/시간)을 피합니다.
 */
export const getGithubFileContent = async (
	owner: string,
	repo: string,
	path: string
): Promise<string> => {
	const token = process.env.GITHUB_TOKEN
	const res = await fetch(SpecialEndPoints.Github.Content(owner, repo, path), {
		headers: {
			Accept: 'application/vnd.github+json',
			...(token ? { Authorization: `Bearer ${token}` } : {}),
		},
	})
	const json = await res.json().catch(() => null)

	if (!res.ok || typeof json?.content !== 'string') {
		throw new Error(
			`Failed to fetch GitHub content ${owner}/${repo}/${path}: ${res.status} ${json?.message ?? res.statusText}`
		)
	}

	return Buffer.from(json.content, 'base64').toString('utf-8')
}
