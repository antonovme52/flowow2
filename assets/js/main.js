// Smooth scroll helpers
function smoothScrollTo(target) {
	var el = typeof target === 'string' ? document.querySelector(target) : target;
	if (!el) return;
	var top = el.getBoundingClientRect().top + window.pageYOffset - 62; // header height offset
	window.scrollTo({ top: top, behavior: 'smooth' });
}

// Mobile nav toggle
(function(){
	var burger = document.querySelector('.hamburger');
	if(!burger) return;

	var mobile = document.createElement('nav');
	mobile.className = 'mobile-nav';
	mobile.innerHTML = [
		'<a href="#catalog">Каталог</a>',
		'<a href="#why">Почему мы</a>',
		'<a href="#reviews">Отзывы</a>',
		'<a href="#delivery">Доставка</a>',
		'<a href="#contact">Контакты</a>'
	].join('');
	document.body.appendChild(mobile);

	burger.addEventListener('click', function(){
		var expanded = this.getAttribute('aria-expanded') === 'true';
		this.setAttribute('aria-expanded', String(!expanded));
		mobile.classList.toggle('open');
	});

	mobile.addEventListener('click', function(e){
		if(e.target.matches('a[href^="#"]')){
			e.preventDefault();
			smoothScrollTo(e.target.getAttribute('href'));
			mobile.classList.remove('open');
			burger.setAttribute('aria-expanded','false');
		}
	});
})();

// Smooth scroll for header/footer links
document.addEventListener('click', function(e){
	var link = e.target.closest('a[href^="#"]');
	if(!link) return;
	var href = link.getAttribute('href');
	if (href && href.length > 1) {
		e.preventDefault();
		smoothScrollTo(href);
	}
});

// Scroll down button
document.querySelectorAll('[data-scroll]').forEach(function(btn){
	btn.addEventListener('click', function(){
		smoothScrollTo(this.getAttribute('data-scroll'));
	});
});

// Multi-layer parallax in hero (mouse + scroll)
(function(){
	var layers = Array.prototype.slice.call(document.querySelectorAll('.hero .layer'));
	if(!layers.length) return;

	var mouseX = 0, mouseY = 0, winW = window.innerWidth, winH = window.innerHeight;
	var isMobile = window.innerWidth <= 820 || 'ontouchstart' in window;
	var isAnimating = false;

	window.addEventListener('resize', function(){
		winW = window.innerWidth; winH = window.innerHeight;
		isMobile = window.innerWidth <= 820 || 'ontouchstart' in window;
	});

	// Mouse movement parallax (desktop only)
	if(!isMobile){
		document.addEventListener('mousemove', function(e){
			mouseX = (e.clientX / winW) - 0.5;
			mouseY = (e.clientY / winH) - 0.5;
		});
	}

	var lastY = window.pageYOffset;
	var rafId = null;
	function updateParallax(){
		if(isAnimating) return;
		isAnimating = true;
		
		var scrollY = window.pageYOffset;
		layers.forEach(function(layer){
			var depth = parseFloat(layer.getAttribute('data-depth')) || 0.2;
			var translateX = isMobile ? 0 : mouseX * depth * 30;
			var translateY = isMobile ? (scrollY * depth * 0.3) : (mouseY * depth * 30 + (scrollY - lastY) * depth * 0.1);
			layer.style.transform = 'translate3d(' + translateX + 'px,' + translateY + 'px,0)';
		});
		lastY = scrollY;
		isAnimating = false;
	}

	// Throttled scroll handler for mobile performance
	var scrollTimeout = null;
	window.addEventListener('scroll', function(){
		if(!isMobile){
			updateParallax();
			return;
		}
		// Throttle on mobile
		if(scrollTimeout) return;
		scrollTimeout = requestAnimationFrame(function(){
			updateParallax();
			scrollTimeout = null;
		});
	}, { passive: true });

	// Initial update
	updateParallax();
})();

// Lazy background images for product cards
(function(){
	var cards = Array.prototype.slice.call(document.querySelectorAll('.card-media'));
	
	if(!('IntersectionObserver' in window)) {
		cards.forEach(function(c){ 
			c.style.backgroundImage = getComputedStyle(c).getPropertyValue('--bg'); 
		});
		return;
	}
	
	var io = new IntersectionObserver(function(entries){
		entries.forEach(function(entry){
			if(entry.isIntersecting){
				var el = entry.target;
				el.style.backgroundImage = getComputedStyle(el).getPropertyValue('--bg');
				io.unobserve(el);
			}
		});
	},{ rootMargin: '200px' });
	
	cards.forEach(function(c){ 
		io.observe(c); 
	});
})();


