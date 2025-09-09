// Minimal runtime for Be Tough template

// Loading tips
const loadingTips = [
	"Sharpening the blade...",
	"Charging a heavy attack...",
	"Listening for incoming sinners...",
	"Gathering powerful upgrades...",
	"Preparing the arena...",
	"Tuning those PSX vibes...",
	"Becoming the Judge of Sinners..."
];

document.addEventListener('DOMContentLoaded', function() {
	setupEventListeners();
	setupAnimationObserver();
	setupKeyboardShortcuts();
	window.loadingTips = loadingTips;
});

function setupEventListeners() {
	const shareBtn = document.getElementById('shareBtn');
	if (shareBtn) shareBtn.addEventListener('click', toggleShareDropdown);

	const playButton = document.getElementById('playButton');
	if (playButton) playButton.addEventListener('click', startGame);

	document.addEventListener('click', handleOutsideClick);
	window.addEventListener('resize', handleResize);
	handleResize();
}

// Game lifecycle
function startGame() {
	const gamePreview = document.getElementById('gamePreview');
	const gameLoader = document.getElementById('gameLoader');
	const gameFrame = document.getElementById('gameFrame');
	const gameControls = document.getElementById('gameControls');

	if (!gamePreview || !gameLoader || !gameFrame || !gameControls) return;

	gamePreview.style.opacity = '0';
	gamePreview.style.transform = 'scale(0.95)';

	setTimeout(() => {
		gamePreview.classList.add('hidden');
		gameLoader.classList.remove('hidden');
		gameLoader.classList.add('flex');
		gameControls.classList.remove('hidden');

		// TODO: fill playable embed URL when available
		gameFrame.src = 'https://html.itch.zone/html/14245028/betough_html/index.html';
		startGameLoading();
	}, 300);
}

function startGameLoading() {
	const progressFill = document.getElementById('progressFill');
	const tipsEl = document.getElementById('loadingTips');
	if (!progressFill || !tipsEl) return;

	let progress = 0;
	let tipIndex = 0;

	const tipInterval = setInterval(() => {
		tipsEl.style.opacity = '0';
		setTimeout(() => {
			tipIndex = (tipIndex + 1) % window.loadingTips.length;
			tipsEl.textContent = window.loadingTips[tipIndex];
			tipsEl.style.opacity = '1';
		}, 300);
	}, 2500);

	const loadingInterval = setInterval(() => {
		const increment = Math.random() * 15 + 5;
		progress = Math.min(progress + increment, 100);
		progressFill.style.width = progress + '%';

		if (progress >= 100) {
			clearInterval(loadingInterval);
			clearInterval(tipInterval);
			setTimeout(hideLoaderAndShowGame, 800);
		}
	}, 200);
}

function hideLoaderAndShowGame() {
	const gameLoader = document.getElementById('gameLoader');
	const gameFrame = document.getElementById('gameFrame');
	if (!gameLoader || !gameFrame) return;

	gameLoader.style.opacity = '0';
	setTimeout(() => {
		gameLoader.classList.add('hidden');
		gameFrame.classList.remove('hidden');
		gameFrame.style.opacity = '0';
		setTimeout(() => {
			gameFrame.style.transition = 'opacity 0.6s ease-in-out';
			gameFrame.style.opacity = '1';
		}, 100);
	}, 400);
}

function handleGameLoaded() {
	// Keep for onload callback in index.html
}
window.handleGameLoaded = handleGameLoaded;

// Fullscreen and refresh
function toggleFullscreen() {
	const gameFrame = document.getElementById('gameFrame');
	if (!gameFrame) return;

	if (!document.fullscreenElement) {
		if (gameFrame.requestFullscreen) {
			gameFrame.requestFullscreen().catch(() => {
				window.open(gameFrame.src, '_blank', 'width=1024,height=768');
			});
		}
	} else {
		document.exitFullscreen && document.exitFullscreen();
	}
}

function refreshGame() {
	const gameFrame = document.getElementById('gameFrame');
	const gameLoader = document.getElementById('gameLoader');
	if (!gameFrame || !gameLoader) return;

	gameFrame.classList.add('hidden');
	gameLoader.classList.remove('hidden');
	gameLoader.classList.add('flex');
	const bar = document.getElementById('progressFill');
	if (bar) bar.style.width = '0%';
	gameFrame.src = gameFrame.src;
	startGameLoading();
}

// Share dropdown and actions
function toggleShareDropdown() {
	const dropdown = document.getElementById('shareDropdown');
	if (!dropdown) return;
	const isVisible = !dropdown.classList.contains('opacity-0');
	if (isVisible) {
		closeShareDropdown();
	} else {
		dropdown.classList.remove('opacity-0', 'invisible');
		dropdown.classList.add('opacity-100', 'visible');
	}
}

function closeShareDropdown() {
	const dropdown = document.getElementById('shareDropdown');
	if (!dropdown) return;
	dropdown.classList.add('opacity-0', 'invisible');
	dropdown.classList.remove('opacity-100', 'visible');
}

function shareToFacebook() {
	const url = encodeURIComponent('https://be-tough.online');
	const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
	window.open(fbUrl, '_blank', 'width=600,height=400');
	showToast('Opening Facebook share');
	closeShareDropdown();
}

function shareToTwitter() {
	const text = encodeURIComponent('Playing Be Tough!');
	const url = encodeURIComponent('https://be-tough.online');
	const hashtags = encodeURIComponent('FPS,Roguelike,IndieGame');
	const twitterUrl = `https://twitter.com/intent/tweet?text=${text}&url=${url}&hashtags=${hashtags}`;
	window.open(twitterUrl, '_blank', 'width=600,height=400');
	showToast('Opening Twitter share');
	closeShareDropdown();
}

function shareToReddit() {
	const title = encodeURIComponent('Be Tough - Rogue-Like FPS');
	const url = encodeURIComponent('https://be-tough.online');
	const redditUrl = `https://www.reddit.com/submit?url=${url}&title=${title}`;
	window.open(redditUrl, '_blank', 'width=800,height=600');
	showToast('Opening Reddit share');
	closeShareDropdown();
}

function copyLink() {
	const url = 'https://be-tough.online';
	if (navigator.clipboard && window.isSecureContext) {
		navigator.clipboard.writeText(url).then(() => showToast('Game link copied!')).catch(() => fallbackCopyText(url));
	} else {
		fallbackCopyText(url);
	}
	closeShareDropdown();
}

function fallbackCopyText(text) {
	const textArea = document.createElement('textarea');
	textArea.value = text;
	textArea.style.position = 'fixed';
	textArea.style.opacity = '0';
	document.body.appendChild(textArea);
	textArea.select();
	try {
		document.execCommand('copy');
		showToast('Game link copied!');
	} catch (err) {
		showToast('Copy failed, please copy manually');
	}
	document.body.removeChild(textArea);
}

// Toasts
function showToast(message, type = 'info') {
	const toast = document.getElementById('toast');
	if (!toast) return;
	const icon = toast.querySelector('i');
	const text = toast.querySelector('span');
	if (icon) icon.className = 'fas fa-info-circle text-blue-600';
	if (text) text.textContent = message;
	toast.classList.remove('translate-x-full');
	toast.classList.add('translate-x-0');
	setTimeout(() => {
		toast.classList.add('translate-x-full');
		toast.classList.remove('translate-x-0');
	}, 3000);
}

// Outside click for dropdown
function handleOutsideClick(e) {
	if (!e.target.closest('#shareBtn') && !e.target.closest('#shareDropdown')) {
		closeShareDropdown();
	}
}

// Intersection animations
function setupAnimationObserver() {
	const observer = new IntersectionObserver((entries) => {
		entries.forEach(entry => {
			if (entry.isIntersecting) {
				entry.target.classList.add('animate-slide-up');
			}
		});
	}, { threshold: 0.1 });

	document.querySelectorAll('section').forEach(section => observer.observe(section));
}

// Responsive sizing
function handleResize() {
	const gameFrame = document.getElementById('gameFrame');
	if (!gameFrame) return;
	const gameContainer = gameFrame.closest('section') || gameFrame.parentElement;
	const width = window.innerWidth;
	if (width <= 640) {
		gameFrame.style.minHeight = '400px';
		if (gameContainer) gameContainer.style.minHeight = '400px';
	} else if (width <= 768) {
		gameFrame.style.minHeight = '500px';
		if (gameContainer) gameContainer.style.minHeight = '500px';
	} else {
		gameFrame.style.minHeight = '600px';
		if (gameContainer) gameContainer.style.minHeight = '600px';
	}
}

// Keyboard shortcuts
function setupKeyboardShortcuts() {
	document.addEventListener('keydown', function(e) {
		if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.altKey && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
			e.preventDefault();
			toggleFullscreen();
		}
		if ((e.key === 'r' || e.key === 'R') && e.ctrlKey) {
			const gameFrame = document.getElementById('gameFrame');
			if (gameFrame && !gameFrame.classList.contains('hidden')) {
				e.preventDefault();
				refreshGame();
			}
		}
		if (e.key === 'Escape' && document.fullscreenElement) {
			document.exitFullscreen && document.exitFullscreen();
		}
	});
}


