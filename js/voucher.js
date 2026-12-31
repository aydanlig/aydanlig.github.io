/* =========================================================
   voucher.js – gift voucher order (/gutschein/ + /en/voucher/) and the card tool (/labor/gutschein-karte.html)
   The card next to the form shows the voucher live. On "Zahlungspflichtig bestellen" the order is e-mailed
   (formsubmit.co, sent by forms.js) and the buyer lands on the pay page with the amount filled in.
   PRICES: portrait amounts = data-amount in the HTML. Lowest amount = min on the own-amount field. BONUS / BONUS_DAYS / BONUS_FROM below.
   Workshop = data-first / data-more on the people field
   (79 € per person, 49 € from the 6th person on, as on /kleckerkasten/).
   ========================================================= */
(function () {
	var form = document.querySelector('[data-voucher]');
	if (!form) return;
	var EN = (document.documentElement.lang || '').indexOf('en') === 0;
	var TOOL = form.hasAttribute('data-voucher-tool');
	var $ = function (s, r) { return (r || form).querySelector(s); };
	var $$ = function (s, r) { return Array.prototype.slice.call((r || form).querySelectorAll(s)); };
	function money(n) {
		var p = (n % 1 ? n.toFixed(2) : String(n)).split('.');
		p[0] = p[0].replace(/\B(?=(\d{3})+$)/g, EN ? ',' : '.');
		return EN ? '€' + p.join('.') : p.join(',') + ' €';
	}
	function val(name) { var f = $('[name="' + name + '"]:checked') || $('[name="' + name + '"]:not([type="radio"])'); return f ? f.value.trim() : ''; }
	function put(key, text) { $$('[data-v="' + key + '"]', document).forEach(function (el) { el.textContent = text; }); }

	var own = $('[name="Wunschbetrag"]'), BONUS = 15, BONUS_DAYS = 90, BONUS_FROM = 55;
	// what a portrait voucher pays for (prices of /commission.html incl. gift wrapping 5 € and shipping 9,79 €)
	var COVERS = EN ? [
		[300, 'Enough for an A3 portrait in any style, gift-wrapped, shipping within Germany included.'],
		[179, 'Enough for A4 watercolour + ink in a premium frame, gift-wrapped. The bonus also covers shipping within Germany.'],
		[125, 'Enough for an A4 watercolour, gift-wrapped, shipping within Germany included.'],
		[75, 'Enough for an A4 portrait in fineliner + highlight. The bonus also covers gift wrapping and shipping within Germany.'],
		[50, 'Enough for an A5 portrait in fineliner + highlight, gift-wrapped, shipping within Germany included.'],
		[35, 'Enough for an A5 portrait in fineliner + highlight.']
	] : [
		[300, 'Reicht für ein A3-Porträt in jedem Stil, als Geschenk verpackt, Versand in Deutschland inklusive.'],
		[179, 'Reicht für A4 Aquarell + Tusche im hochwertigen Rahmen, als Geschenk verpackt. Mit dem Bonus ist auch der Versand in Deutschland drin.'],
		[125, 'Reicht für ein A4-Aquarell, als Geschenk verpackt, Versand in Deutschland inklusive.'],
		[75, 'Reicht für ein A4-Porträt in Fineliner + Highlight. Mit dem Bonus sind auch Geschenkverpackung und Versand in Deutschland drin.'],
		[50, 'Reicht für ein A5-Porträt in Fineliner + Highlight, als Geschenk verpackt, Versand in Deutschland inklusive.'],
		[35, 'Reicht für ein A5-Porträt in Fineliner + Highlight.']
	];
	// what the voucher is worth right now (0 = not filled in yet)
	function state() {
		var shop = val('Gutschein fuer') === 'Kleckerkasten', people = 0, sum = 0, what;
		if (shop) {
			var p = $('[name="Personen"]');
			people = Math.max(0, parseInt(p.value, 10) || 0);
			sum = Math.min(people, 5) * +p.getAttribute('data-first') + Math.max(0, people - 5) * +p.getAttribute('data-more');
			what = EN ? 'Kleckerkasten painting workshop for ' + people + (people === 1 ? ' person' : ' people') : 'Kleckerkasten-Malworkshop für ' + people + (people === 1 ? ' Person' : ' Personen');
		} else {
			var pick = $('[name="Betrag"]:checked');
			sum = pick && pick.value !== 'Wunschbetrag' ? +pick.getAttribute('data-amount') : parseFloat(own.value) || 0;
			sum = Math.round(sum * 100) / 100;
			what = EN ? 'Hand-painted portrait from a photo' : 'Handgemaltes Porträt nach Foto';
		}
		return { shop: shop, sum: sum, what: what };
	}
	function render() {
		var s = state();
		$$('[data-if]').forEach(function (box) {
			var on = box.getAttribute('data-if') === (s.shop ? 'workshop' : 'portrait');
			box.hidden = !on;
			$$('input', box).forEach(function (i) { i.disabled = !on; });
		});
		own.required = !s.shop && val('Betrag') === 'Wunschbetrag';
		if (!own.required) own.setCustomValidity('');
		var c = COVERS.filter(function (r) { return s.sum >= r[0]; })[0];
		$('[data-covers]').textContent = s.shop ? '' : c ? c[1] : (EN ? 'Your own amount starts at €35.' : 'Dein eigener Betrag geht ab 35 € los.');
		s.bonus = s.sum >= BONUS_FROM ? BONUS : 0;
		if (!s.shop && c && !s.bonus) $('[data-covers]').textContent += EN ? ' From €' + BONUS_FROM + ' you get a €' + BONUS + ' bonus on top.' : ' Ab ' + BONUS_FROM + ' € gibt es ' + BONUS + ' € Bonus dazu.';
		$$('[data-bonus]', document).forEach(function (el) { el.hidden = !s.bonus; });
		put('worth', money(s.sum + s.bonus));
		var day = $('[name="Anlass"]'), opt = day.options[day.selectedIndex];
		var greet = opt && opt.getAttribute('data-card');   // DE "Gutschein zum Muttertag", EN "Gift voucher: Merry Christmas"
		put('occasion', EN ? 'Gift voucher' + (greet ? ': ' + greet : '') : 'Gutschein' + (greet ? ' ' + greet.charAt(0).toLowerCase() + greet.slice(1) : ''));
		put('to', (EN ? 'For ' : 'Für ') + (val('Fuer') || (EN ? 'someone special' : 'einen lieben Menschen')));
		put('from', val('Von') ? (EN ? 'from ' : 'von ') + val('Von') : '');
		put('text', val('Grusstext'));
		put('what', s.what);
		put('sum', s.sum > 0 ? money(s.sum) : '–');
		// what gets paid = voucher + printed card
		var way = $('[name="Lieferung"]:checked');
		s.fee = way ? +way.getAttribute('data-fee') || 0 : 0;
		s.pay = s.sum + s.fee;
		put('pay', s.sum > 0 ? money(s.pay) : '–');
		var feeRow = $('[data-fee-row]'); if (feeRow) feeRow.hidden = !s.fee;
		$$('[data-delivery]').forEach(function (box) {
			var on = !!way && box.getAttribute('data-delivery') === way.value;
			box.hidden = !on;
			$$('input', box).forEach(function (i) { i.disabled = !on; });
		});
		var when = $('[data-delivery-date]');
		if (when) { when.hidden = !way || way.value === 'PDF an mich'; $('input', when).disabled = when.hidden; }
		// amount hidden: the card names the gift instead
		var secret = $('[name="Betrag verstecken"]').checked;
		$$('.v-sum', document).forEach(function (el) { el.classList.toggle('v-sum--word', secret); if (secret) el.textContent = s.shop ? (EN ? 'A workshop' : 'Ein Workshop') : (EN ? 'A portrait' : 'Ein Porträt'); });
		bonusDate();
		$$('.voucher', document).forEach(function (c) { c.setAttribute('data-motif', val('Motiv')); });
		if (TOOL) put('code', val('Code'));
		fit();
		return s;
	}
	// long names or messages: make that text smaller until everything fits on the card (the code must never be cut off)
	function fit() {
		$$('.voucher', document).forEach(function (c) {
			var box = c.querySelector('.voucher-in');
			for (var k = 100; k >= 45; k -= 5) {
				c.style.setProperty('--fit', k / 100);
				if (box.offsetHeight <= box.offsetWidth * 148 / 210 + 1) break;
			}
		});
	}
	if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
	var year = new Date().getFullYear() + 3;
	put('until', EN ? '31 December ' + year : '31.12.' + year);
	// 90 days count from the day the voucher goes out (today, or the chosen date)
	var lastText = '';
	function bonusDate() {
		var f = $('[name="Versanddatum"]'), m = f && !f.disabled && /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(f.value), t = new Date();
		var from = m ? new Date(+m[3], m[2] - 1, +m[1]) : t;
		if (!(from > t)) from = t;
		var last = new Date(from.getFullYear(), from.getMonth(), from.getDate() + BONUS_DAYS);
		lastText = last.toLocaleDateString(EN ? 'en-GB' : 'de-DE', EN ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: '2-digit', month: '2-digit', year: 'numeric' });
		put('bonus-date', lastText);
	}
	// the workshop starts with the splash design, until the visitor picks one
	var motifPicked = false;
	form.addEventListener('change', function (e) {
		if (e.target.name === 'Motiv') motifPicked = true;
		if (e.target.name === 'Gutschein fuer' && !motifPicked) startMotif();
	});
	function startMotif() { $('[name="Motiv"][value="' + (val('Gutschein fuer') === 'Kleckerkasten' ? 'klecks' : 'mann') + '"]').checked = true; }
	// typing an own amount picks that option by itself; leaving it for a preset clears the field
	own.addEventListener('focus', function () { $('[name="Betrag"][value="Wunschbetrag"]').checked = true; render(); });
	form.addEventListener('change', function (e) {
		if (e.target.name !== 'Betrag') return;
		if (e.target.value === 'Wunschbetrag') own.focus(); else own.value = '';
	});
	form.addEventListener('input', render);
	form.addEventListener('change', render);

	/* a holiday from the strip fills in the occasion: ?anlass=valentinstag, or a tap on this page */
	function occasion(id) {
		var o = $('[name="Anlass"] option[data-id="' + id + '"]');
		if (o) { o.selected = true; render(); }
	}
	var q = new URLSearchParams(location.search);
	if (/^[a-z]+$/.test(q.get('anlass') || '')) occasion(q.get('anlass'));
	if (q.get('fuer') === 'workshop') { $('[name="Gutschein fuer"][value="Kleckerkasten"]').checked = true; startMotif(); }
	document.addEventListener('click', function (e) {
		var a = e.target.closest && e.target.closest('[data-gift-day]');
		if (!a || TOOL) return;
		e.preventDefault();
		occasion(a.getAttribute('data-gift-day'));
		document.getElementById('bestellen').scrollIntoView();
	});

	function rnd(n) {   // no 0/O/1/I, so codes can be typed from paper
		var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', a = new Uint8Array(n), out = '';
		crypto.getRandomValues(a);
		a.forEach(function (x) { out += abc[x % 32]; });
		return out;
	}
	if (TOOL) {
		var code = $('[name="Code"]');
		var fresh = function () { code.value = 'FOX-' + rnd(4) + '-' + rnd(4); render(); };
		fresh();
		$('[data-new-code]').addEventListener('click', fresh);
		$('[data-print]').addEventListener('click', function () { window.print(); });
		$('[data-copy]').addEventListener('click', function () {
			var s = render(), b = this, old = b.textContent;
			navigator.clipboard.writeText([val('Code'), money(s.sum), s.what, val('Fuer'), val('Bestellnummer'), 'gültig bis 31.12.' + year, s.bonus ? '15 € Bonus bis ' + lastText : ''].filter(Boolean).join(' | '))
				.then(function () { b.textContent = 'Kopiert'; setTimeout(function () { b.textContent = old; }, 1500); });
		});
	} else {
		form.addEventListener('submit', function (e) {
			var s = render();
			if (!(s.sum > 0)) { e.preventDefault(); return; }
			var d = new Date(), two = function (n) { return ('0' + n).slice(-2); };
			var nr = 'GS-' + String(d.getFullYear()).slice(2) + two(d.getMonth() + 1) + two(d.getDate()) + '-' + rnd(4);
			var link = location.origin + (EN ? '/en' : '') + '/bestellt.html?nr=' + nr + '&sum=' + s.pay.toFixed(2);
			var set = function (n, v) { $('[name="' + n + '"]').value = v; };
			set('Bestellnummer', nr);
			set('Gutscheinwert', money(s.sum) + ' - ' + s.what);
			set('_subject', 'Neue GUTSCHEIN-Bestellung ' + nr + ' – ' + money(s.pay));
			set('Zu zahlen', money(s.pay));
			set('Bonus bis', s.bonus ? lastText : EN ? 'no bonus' : 'kein Bonus');
			try { sessionStorage.setItem('sfp-gift', JSON.stringify({ nr: nr, html: document.querySelector('.voucher').outerHTML })); } catch (err) { /* private mode: no card to print early */ }
			set('_next', link);
			var by = val('Lieferung'), date = val('Versanddatum'), sent = EN
				? (by === 'PDF an mich' ? 'I e-mail you the voucher as a PDF' : by === 'Karte per Post' ? 'I post the printed card and e-mail you the PDF' : 'I e-mail the voucher straight to the person you are giving it to') + (date && by !== 'PDF an mich' ? ', on ' + date + '. ' : ', usually within 48 hours. ')
				: (by === 'PDF an mich' ? 'schicke ich dir den Gutschein als PDF per E-Mail' : by === 'Karte per Post' ? 'schicke ich die gedruckte Karte per Post los und dir das PDF per E-Mail' : 'schicke ich den Gutschein direkt an die beschenkte Person') + (date && by !== 'PDF an mich' ? ', am ' + date + '. ' : ', meist innerhalb von 48 Stunden. ');
			set('_autoresponse', EN
				? 'Thank you for your voucher order! Order number: ' + nr + ' · Amount: ' + money(s.pay) + '\n\nPay here: ' + link +
				'\n\nOnce your payment is in, ' + sent +
				'It is valid until 31 December ' + year + '.' + (s.bonus ? ' If it is redeemed by ' + lastText + ', I add a €15 bonus.' : '') + '\n\nAydan Lig\'on · SmileyFoxyPortraits'
				: 'Danke für deine Gutschein-Bestellung! Bestellnummer: ' + nr + ' · Betrag: ' + money(s.pay) + '\n\nHier bezahlen: ' + link +
				'\n\nSobald deine Zahlung da ist, ' + sent +
				'Er ist gültig bis 31.12.' + year + '.' + (s.bonus ? ' Wird er bis ' + lastText + ' eingelöst, lege ich 15 € Bonus drauf.' : '') + '\n\nAydan Lig\'on · SmileyFoxyPortraits');
		});
	}

	/* phones: bar with the amount while the end of the form is still out of sight */
	var bar = document.querySelector('[data-gift-bar]'), end = document.getElementById('abschluss');
	if (bar && end && window.IntersectionObserver) {
		var inForm = false, atEnd = false, show = function () { bar.hidden = !inForm || atEnd; };
		new IntersectionObserver(function (e) { inForm = e[0].isIntersecting; show(); }, { rootMargin: '-45% 0px -45% 0px' }).observe(form);
		new IntersectionObserver(function (e) { atEnd = e[0].isIntersecting || e[0].boundingClientRect.top < 0; show(); }).observe(end);
	}
	render();
})();
