/* eslint-disable no-undef */

self.addEventListener('notificationclick', function (event) {
	const url = event.notification.data?.url
	if (!url) return
	event.notification.close()
	event.waitUntil(clients.openWindow(url))
})

// package.json의 firebase와 같은 버전을 사용
importScripts('https://www.gstatic.com/firebasejs/12.19.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/12.19.0/firebase-messaging-compat.js')

firebase.initializeApp({
	apiKey: 'AIzaSyDWnwXCBaP1C627gfIBQxyZbmNnAU_b_1Q',
	authDomain: 'koreanlist-e95d9.firebaseapp.com',
	projectId: 'koreanlist-e95d9',
	storageBucket: 'koreanlist-e95d9.firebasestorage.app',
	messagingSenderId: '716438516411',
	appId: '1:716438516411:web:cddd6c7cc3b0571fa4af9e',
})

const messaging = firebase.messaging()

/*
{
	type: 'vote-available',
	name: target.name,
	imageUrl: image ?? undefined,
	url: `/${isBot ? 'bots' : 'servers'}/${noti.target_id}`,
}
*/

messaging.onBackgroundMessage(function (payload) {
	if (payload.data.type !== 'vote-available') return
	const notificationTitle = '투표 알림'
	const notificationOptions = {
		body: `${payload.data.name}의 투표가 가능합니다.`,
		icon: payload.data.imageUrl,
	}
	notificationOptions.data = payload.data

	return self.registration.showNotification(notificationTitle, notificationOptions)
})
