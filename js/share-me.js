/* "Tell someone about me" box on the contact page: share a short summary + link */
(function () {
	document.querySelectorAll('[data-share-me]').forEach(function (box) {
		var url = box.getAttribute('data-url'), subj = box.getAttribute('data-subj');
		var text = box.querySelector('[data-share-text]').textContent.trim();
		var full = text + ' ' + url;
		var wa = box.querySelector('[data-share-wa]'), mail = box.querySelector('[data-share-mail]');
		if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(full);
		if (mail) mail.href = 'mailto:?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(full);
		var nat = box.querySelector('[data-share-native]');
		if (nat) {
			if (!navigator.share) nat.hidden = true;
			else nat.addEventListener('click', function () { navigator.share({ title: subj, text: text, url: url }).catch(function () {}); });
		}
		var cp = box.querySelector('[data-share-copy]');
		if (cp) cp.addEventListener('click', function () {
			var done = function () { var o = cp.textContent; cp.textContent = cp.getAttribute('data-done'); setTimeout(function () { cp.textContent = o; }, 1800); };
			if (navigator.clipboard) navigator.clipboard.writeText(full).then(done, function () {});
		});
	});
})();
