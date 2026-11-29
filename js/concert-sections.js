/* concert-sections.js – inside "Mehr Konzert-Zeichnungen": every concert (.band-set) becomes its own
   little section: subtitle (from the first picture's data-caption, text before " – ") + ALL its sketches
   as thumbnails (no more one-tile carousels). Thumbnail = band-N-klein.jpg when the link is band-N.jpg. */
document.addEventListener('DOMContentLoaded', function () {
	document.querySelectorAll('.concert-more .band-set').forEach(function (set) {
		var links = set.querySelectorAll('a[href]');
		if (!links.length) return;
		var cap = (links[0].getAttribute('data-caption') || '').split(' – ')[0] || (location.pathname.indexOf('/en/') === 0 ? 'More concert sketches' : 'Weitere Konzert-Skizzen');
		if (cap) { var h = document.createElement('h3'); h.className = 'cs-title'; h.textContent = cap; set.insertBefore(h, links[0]); }
		set.classList.add('cs-section');
		links.forEach(function (a) {
			var badge = a.querySelector('.set-badge'); if (badge) badge.remove();
			if (a.querySelector('img')) return;
			var href = a.getAttribute('href'), im = document.createElement('img');
			im.src = /\/band-\d+\.jpg$/.test(href) ? href.replace(/\.jpg$/, '-klein.jpg') : href;
			im.alt = a.getAttribute('data-alt') || ''; im.loading = 'lazy'; im.decoding = 'async';
			a.appendChild(im); a.hidden = false;
		});
	});
});
