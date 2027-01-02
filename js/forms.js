/* =========================================================
   forms.js – helpers for all forms
   1. "Einen Moment bitte" popup while a form is being sent (see below)
   2. Date picker (DD.MM.YYYY) for all date fields – German, or English on the /en/ pages

   Uses flatpickr (self-hosted in /js/vendor, MIT license), so every visitor
   sees German dates, no matter which language their browser is set to.

   <input type="text" data-date-field data-min-days="14">  -> earliest = today + 14 days
   <input type="text" data-date-field data-min-days="0">   -> no dates in the past
   Earlier dates are greyed out and can't be picked.

   Optional: data-express-min-days="3" + a checkbox name="Express"
   Optional: data-rush-days="1" + a hidden checkbox [data-rush-fee] + <p data-rush-note hidden>:
     earlier dates (from today + rush days) stay pickable, are shown orange and add the rush fee
   in the same form -> with Express ticked the earliest date is today + 3.
   ========================================================= */
(function () {
	// English pages (<html lang="en">, the /en/ folder) get English texts and an English date picker
	var EN = (document.documentElement.lang || '').indexOf('en') === 0;
	// business forms (events page, _next=…?sie=1): the popups speak "Sie"
	var SIE = !EN && !!document.querySelector('input[name="_next"][value*="sie=1"]');

	function daysFromToday(days) {
		var d = new Date();
		d.setHours(0, 0, 0, 0);
		d.setDate(d.getDate() + days);
		return d;
	}

	/* ---------- "Einen Moment bitte" popup while a form is being sent ----------
	   formsubmit.co needs ~15 seconds before it shows the thank-you page.
	   The popup tells visitors to wait and the button is locked against double-sending.
	   Styles are inside this script, so it also works on the old store page. */
	function showWaitPopup() {
		if (document.getElementById('wait-popup')) return;
		var box = document.createElement('div');
		box.id = 'wait-popup';
		box.setAttribute('role', 'alert');
		box.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;' +
			'padding:20px;background:rgba(15,12,17,0.65);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
		box.innerHTML =
			'<div style="max-width:360px;width:100%;background:#FBF7F3;color:#1A1615;border-radius:18px;padding:28px 24px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.3)">' +
			'<div class="wait-spinner" style="width:42px;height:42px;margin:0 auto 16px;border:4px solid #E2D6CE;border-top-color:#FF6B35;border-radius:50%"></div>' +
			'<strong style="display:block;font-size:1.15rem;margin-bottom:8px">' + (EN ? 'One moment please …' : 'Einen Moment bitte …') + '</strong>' +
			'<span style="color:#6B5560;line-height:1.5">' + (EN ? 'Your message is being sent. This can take up to 15 seconds – please don’t close the page.'
				: SIE ? 'Ihre Nachricht wird gesendet. Das kann bis zu 15 Sekunden dauern – bitte schließen Sie die Seite nicht.' : 'Deine Nachricht wird gesendet. Das kann bis zu 15 Sekunden dauern – bitte schließe die Seite nicht.') + '</span></div>';
		var style = document.createElement('style');
		style.textContent = '@keyframes wait-spin{to{transform:rotate(360deg)}}#wait-popup .wait-spinner{animation:wait-spin 0.9s linear infinite}';
		box.appendChild(style);
		document.body.appendChild(box);
	}

	function hideWaitPopup() {
		var box = document.getElementById('wait-popup');
		if (box) box.remove();
		document.querySelectorAll('form[data-sending] [type="submit"]').forEach(function (b) { b.disabled = false; });
	}

	// formsubmit.co is sometimes down and then redirects to its own timeout page.
	// So forms are sent in the background (formsubmit's AJAX endpoint): success -> our thank-you page (_next),
	// error or no answer -> a popup with the e-mail address instead of the timeout page.
	// Forms with file uploads keep the normal sending (attachments), but get the popup after a long wait.
	var MAIL = '<a href="mailto:aydan@smileyfoxyportraits.com">aydan@smileyfoxyportraits.com</a>';
	function showFailPopup() {
		showWaitPopup();
		var box = document.getElementById('wait-popup');
		var spin = box.querySelector('.wait-spinner'); if (spin) spin.remove();
		box.querySelector('strong').textContent = EN ? 'Form not working?' : 'Formular klappt nicht?';
		box.querySelector('span').innerHTML = (EN
			? 'Our form service is sometimes down – just e-mail me instead: '
			: SIE ? 'Der Formular-Dienst ist manchmal kurz gestört – schreiben Sie mir einfach eine E-Mail: ' : 'Der Formular-Dienst ist manchmal kurz gestört – schreib mir einfach eine E-Mail: ') + MAIL +
			'<button type="button" data-wait-close style="margin-top:14px;display:block;width:100%;padding:10px;border-radius:12px;border:2px solid #1A1615;background:#fff;color:#1A1615;font:inherit;cursor:pointer">' +
			(EN ? 'Back to the form' : 'Zurück zum Formular') + '</button>';
		box.querySelector('[data-wait-close]').addEventListener('click', hideWaitPopup);
	}
	// listening on the document: runs after the forms' own checks (e.g. the date check), so e.defaultPrevented is final
	document.addEventListener('submit', function (e) {
		var form = e.target;
		if (e.defaultPrevented || !form.matches || !form.matches('form[action*="formsubmit.co"]')) return;
		form.setAttribute('data-sending', '');
		var useAjax = !form.querySelector('input[type="file"]') && window.fetch && window.FormData;
		var data = useAjax ? new FormData(form) : null;   // read before the buttons get disabled
		if (useAjax && e.submitter && e.submitter.name) data.append(e.submitter.name, e.submitter.value);
		form.querySelectorAll('[type="submit"]').forEach(function (b) { b.disabled = true; });
		showWaitPopup();
		if (!useAjax) {
			setTimeout(function () { if (document.getElementById('wait-popup')) showFailPopup(); }, 45000);
			return;
		}
		e.preventDefault();
		var url = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/').replace('/ajax/ajax/', '/ajax/');
		var next = data.get('_next');
		// formsubmit sometimes answers "Server Error" (e.g. on umlauts): try 1 = as JSON, try 2 = same data as plain ASCII,
		// try 3 = the normal (non-AJAX) form post. Only if all fail: the popup with the e-mail address.
		function ascii(s) {
			return String(s).replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe')
				.replace(/Ü/g, 'Ue').replace(/ß/g, 'ss').replace(/[–—]/g, '-').replace(/€/g, 'EUR').replace(/[^\x00-\x7F]/g, '');
		}
		function cleaned() {
			var p = new URLSearchParams();
			data.forEach(function (v, k) { p.append(ascii(k), ascii(v)); });
			return p;
		}
		// formsubmit answers "Server Error" on multipart data with umlauts/€ in the values, but takes the same data fine as JSON
		function json() {
			var o = {};
			data.forEach(function (v, k) { o[k] = k in o ? o[k] + ', ' + v : v; });
			return JSON.stringify(o);
		}
		function success() {
			if (next) location.href = next;
			else { hideWaitPopup(); form.reset(); alert(EN ? 'Thank you – your message has been sent!' : SIE ? 'Danke – Ihre Nachricht ist angekommen!' : 'Danke – deine Nachricht ist angekommen!'); }
		}
		function attempt(n) {
			if (n === 3) { setTimeout(function () { if (document.getElementById('wait-popup')) showFailPopup(); }, 45000); return HTMLFormElement.prototype.submit.call(form); }
			var done = false;
			var fail = function () { if (done) return; done = true; clearTimeout(timer); setTimeout(function () { attempt(n + 1); }, 1500); };
			var timer = setTimeout(fail, 60000);   // formsubmit can take ~30-60 s; shorter = duplicate sends
			fetch(url, n === 1
				? { method: 'POST', body: json(), headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' } }
				: { method: 'POST', body: cleaned(), headers: { 'Accept': 'application/json' } })
				.then(function (r) { return r.ok ? r.json() : { success: 'false' }; })
				.then(function (j) { if (done) return; if (String(j.success) !== 'true') return fail(); done = true; clearTimeout(timer); success(); })
				.catch(fail);
		}
		attempt(1);
	});
	// Coming back with the browser's back button: remove the popup again
	window.addEventListener('pageshow', hideWaitPopup);

	document.addEventListener('DOMContentLoaded', function () {
		if (!window.flatpickr) return; // without the picker the field stays a normal text field

		document.querySelectorAll('input[data-date-field]').forEach(function (input) {
			var normalDays = parseInt(input.getAttribute('data-min-days'), 10) || 0;
			var expressDays = input.getAttribute('data-express-min-days');
			var form = input.form;
			var express = form ? form.querySelector('input[name="Express"]') : null;
			var rushAttr = input.getAttribute('data-rush-days');
			var rushFee = rushAttr !== null && form ? form.querySelector('[data-rush-fee]') : null;
			var rushNote = form ? form.querySelector('[data-rush-note]') : null;
			// Before the normal lead time a date needs Express (ticked automatically);
			// before even Express's lead time it is a rush date: Express + rush fee.
			var expressMinDays = expressDays !== null ? parseInt(expressDays, 10) : normalDays;
			function isEarly(d) { return !!(rushFee && express && d && d < daysFromToday(normalDays)); }
			function isRush(d) { return !!(rushFee && d && d < daysFromToday(expressMinDays)); }
			var byDate = false;   // Express was ticked because of the date, not by the customer
			function updateRush() {
				if (!rushFee) return;
				var d = picker.selectedDates[0], rush = isRush(d), early = isEarly(d);
				if (early && !express.checked) {
					byDate = true; express.checked = true;
					express.dispatchEvent(new Event('change', { bubbles: true }));
				} else if (!early && byDate) {   // back to a normal date: take the Express off again that this script ticked
					byDate = false;
					if (express.checked) { express.checked = false; express.dispatchEvent(new Event('change', { bubbles: true })); }
				}
				if (rushNote) {
					rushNote.hidden = !early && !rush;
					rushNote.innerHTML = rush
						? (EN
							? '<strong>Rush date!</strong> Even Express takes 3 days. To finish sooner I have to drop everything else, so on top of Express (+€20) there is a rush fee of €38.'
							: '<strong>Eiltermin!</strong> Selbst Express dauert 3 Tage. Damit es noch schneller geht, lasse ich alles andere liegen – deshalb kommt zum Express (+20 €) noch ein Eilzuschlag von 38 € dazu.')
						: (EN
							? '<strong>Express needed:</strong> this date is earlier than my normal 2 weeks, so Express (+€20) has been ticked for you.'
							: '<strong>Express nötig:</strong> Das Datum ist früher als meine normalen 2 Wochen, deshalb ist Express (+20 €) jetzt angehakt.');
				}
				if (rushFee.checked !== rush) {
					rushFee.checked = rush;
					rushFee.dispatchEvent(new Event('change', { bubbles: true }));   // order.js recalculates the total
				}
			}

			var booked = null, note = null;
			if (input.hasAttribute('data-booked') && window.TERMINE) {
				booked = {};
				/* only real bookings block a day: not the weekly Mauerpark Saturdays (mauer), not cancelled
				   dates and not markets I have only applied for (pending) */
				window.TERMINE.forEach(function (t) { if (!t.mauer && !t.cancelled && !t.pending) booked[t.date] = t; });
				note = document.createElement('p');
				note.className = 'hint booked-note';
				note.hidden = true;
				input.insertAdjacentElement('afterend', note);
			}
			function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
			function showBookedNote(d) {
				var t = d && booked[ymd(d)];
				note.hidden = !t;
				if (t) note.textContent = EN
					? 'I already have a date that day – but maybe I can do both! Tell me what makes your event special and convince me to come.'
					: 'An dem Tag habe ich schon einen Termin – aber vielleicht schaffe ich beides! Erzähl mir, was dein Event besonders macht, und überzeug mich.';
			}

			// "31.02.2027" does not exist: say so instead of turning it into 3 March
			function real(text) {   // TT.MM.JJJJ, from the gift wheel also JJJJ-MM-TT
				var p = text.indexOf('-') === 4 ? text.split('-').reverse() : text.split('.'), d = new Date(+p[2], p[1] - 1, +p[0]);
				return p.length === 3 && p[2].length === 4 && d.getFullYear() === +p[2] && d.getMonth() === p[1] - 1 && d.getDate() === +p[0] ? d : undefined;
			}
			var dateNote = document.createElement('p');
			dateNote.className = 'hint date-note'; dateNote.hidden = true; dateNote.setAttribute('role', 'status');
			function tellDate(text) { dateNote.hidden = !text; dateNote.textContent = text || ''; }

			var picker = window.flatpickr(input, {
				parseDate: real,
				errorHandler: function () {},
				locale: EN ? 'default' : 'de',   // 'default' = flatpickr's built-in English
				dateFormat: 'd.m.Y',      // what the visitor sees AND what arrives in your email
				minDate: daysFromToday(rushFee ? parseInt(rushAttr, 10) || 0 : normalDays),
				disableMobile: true,      // same German calendar on phones
				allowInput: true,   // every date can be picked OR typed (TT.MM.JJJJ, digits only is enough)
				// Event forms (data-booked): days that already have a Termin (js/termine.js) look greyed out
				// but stay clickable – picking one shows an inviting "convince me" note.
				onDayCreate: function (_d, _s, _fp, day) {
					if (booked && booked[ymd(day.dateObj)]) {
						day.classList.add('is-booked');
						day.title = EN ? 'I already have a date here' : 'Hier habe ich schon einen Termin';
					}
					if (!/prevMonthDay|nextMonthDay|flatpickr-disabled/.test(day.className)) {
						if (isRush(day.dateObj)) {
							day.classList.add('is-rush');
							day.title = EN ? 'Rush date: Express +€20 and rush fee +€38' : 'Eiltermin: Express +20 € und Eilzuschlag +38 €';
						} else if (isEarly(day.dateObj)) {
							day.classList.add('is-express');
							day.title = EN ? 'Only with Express: +€20' : 'Nur mit Express: +20 €';
						}
					}
				},
				onChange: function (sel) { if (sel[0]) tellDate(''); if (booked) showBookedNote(sel[0]); updateRush(); }
			});
			input.insertAdjacentElement('afterend', dateNote);
			input.addEventListener('keydown', function (e) { if (e.key === 'Escape') picker.close(); });   // flatpickr ignores Escape while the field itself is active
			input.addEventListener('blur', function () {   // half a date ("20.02"): the calendar empties it, so say what is missing
				if (!input.value.trim()) return;
				setTimeout(function () { if (!input.value && dateNote.hidden) tellDate(EN ? 'Please type the whole date, e.g. 14.02.2027.' : 'Bitte das ganze Datum eintippen, z.\u00a0B.\u00a014.02.2027.'); }, 60);
			}, true);

			// Typing a date: phone number pads often have no "." key, so only digits are needed –
			// the dots are added automatically (12122026 -> 12.12.2026) and a full date is handed to the calendar.
			input.setAttribute('inputmode', 'numeric');
			{
				var setting = false;   // setDate() fires "input" itself: without this the listener would call itself forever
				input.addEventListener('input', function (e) {
					if (setting) return;
					if (e.inputType && e.inputType.indexOf('delete') === 0) return;   // let backspace work normally
					// "3.12.2026": a 1-digit day/month the visitor ended with a dot gets a leading 0
					var p = input.value.split(/\D/);
					var d = p.map(function (s, i) { return i < 2 && i < p.length - 1 && s.length === 1 ? '0' + s : s; })
						.join('').slice(0, 8);
					var out = d.slice(0, 2) + (d.length > 2 ? '.' + d.slice(2, 4) : '') + (d.length > 4 ? '.' + d.slice(4) : '');
					if (d.length === 2 || d.length === 4) out += '.';
					input.value = out;
					if (e.isTrusted) tellDate('');   // the calendar empties a wrong date itself: then the sentence stays
					if (d.length === 8) {
						var day = real(out), min = picker.config.minDate;
						if (!day) return tellDate(EN ? out + ' does not exist. Please pick another date.' : 'Den ' + out + ' gibt es nicht. Bitte nimm ein anderes Datum.'.replace('nimm', SIE ? 'nehmen Sie' : 'nimm'));
						if (min && day < min) return tellDate((EN ? 'That is too soon. The earliest date is ' : 'Das ist zu früh. Es geht frühestens am ') + picker.formatDate(min, 'd.m.Y') + '.');
						setting = true; picker.setDate(out, true, 'd.m.Y'); setting = false;
					}
				});
			}

			function updateMinDate() {
				if (rushFee) {   // unticking Express: an early date no longer works, so it is cleared
					if (!express.checked && isEarly(picker.selectedDates[0])) picker.clear();
					updateRush(); return;
				}
				var days = (express && express.checked && expressDays !== null)
					? parseInt(expressDays, 10)
					: normalDays;
				var min = daysFromToday(days);
				picker.set('minDate', min);
				// A date that is now too early gets cleared, so the visitor picks again
				if (picker.selectedDates[0] && picker.selectedDates[0] < min) {
					picker.clear();
				}
			}
			if (express) express.addEventListener('change', function (e) { if (e.isTrusted) byDate = false; updateMinDate(); });

			// "required" check (the browser can't check read-only picker fields itself)
			if (input.hasAttribute('required') && form) {
				form.addEventListener('submit', function (e) {
					if (!input.value) {
						e.preventDefault();
						input.setCustomValidity(EN ? 'Please pick a date.' : 'Bitte wähle ein Datum.');
						input.reportValidity();
						picker.open();
					}
				});
				input.addEventListener('change', function () { input.setCustomValidity(''); });
			}
		});
	});

	// Express orders: show Aydan's phone number only when "Express" is ticked.
	// The number is put together here (not written in the HTML) so simple spam bots don't find it.
	// HTML: <p data-express-phone hidden></p> in the same form as the Express checkbox.
	document.addEventListener('DOMContentLoaded', function () {
		document.querySelectorAll('[data-express-phone]').forEach(function (box) {
			var express = box.form || box.closest('form');
			express = express ? express.querySelector('input[name="Express"]') : null;
			if (!express) return;
			var num = ['+49', '152', '24171137'];
			var link = '<a href="tel:' + num.join('') + '">' + num.join(' ') + '</a>';
			box.innerHTML = EN
				? '<strong>Express:</strong> Please send the request and also give me a quick call or message: ' + link + '. I don’t see e-mails right away, so this way your express order won’t get lost.'
				: '<strong>Express:</strong> Bitte schick die Anfrage ab und melde dich zusätzlich kurz per Anruf oder Nachricht: ' + link +
				'. E-Mails sehe ich nicht sofort, so geht dein Express-Auftrag nicht unter.';
			function toggle() { box.hidden = !express.checked; }
			express.addEventListener('change', toggle);
			toggle();
		});
	});

	// Dropdown with several checkboxes (<details data-multi-select>): the closed box lists what is ticked,
	// a click outside closes it
	document.addEventListener('DOMContentLoaded', function () {
		document.querySelectorAll('[data-multi-select]').forEach(function (box) {
			var summary = box.querySelector('summary');
			var boxes = box.querySelectorAll('input[type="checkbox"]');
			function update() {
				var names = [];
				boxes.forEach(function (b) { if (b.checked) names.push(b.closest('label').querySelector('strong').textContent); });
				summary.textContent = names.length ? names.join(', ') : summary.getAttribute('data-empty');
			}
			boxes.forEach(function (b) { b.addEventListener('change', update); });
			document.addEventListener('click', function (e) { if (box.open && !box.contains(e.target)) box.open = false; });
			document.addEventListener('keydown', function (e) { if (e.key === 'Escape') box.open = false; });
			update();
		});
	});
})();

/* A link to a folded FAQ question (e.g. "#bildrechte") opens it */
(function () {
	function openTarget() {
		var el = location.hash && document.getElementById(location.hash.slice(1));
		if (el && el.tagName === 'DETAILS') el.open = true;
	}
	window.addEventListener('hashchange', openTarget);
	document.addEventListener('DOMContentLoaded', openTarget);
})();
