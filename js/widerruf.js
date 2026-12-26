/* widerruf.js – withdrawal form for vouchers (/gutschein/widerruf.html, /en/voucher/withdrawal.html)
   Adds date + time and the confirmation e-mail (§ 356a BGB). Sending: /js/forms.js */
(function () {
	var form = document.querySelector('[data-withdraw]');
	if (!form) return;
	var EN = (document.documentElement.lang || '').indexOf('en') === 0;
	form.addEventListener('submit', function () {
		var g = function (n) { return form.querySelector('[name="' + n + '"]'); };
		var at = new Date().toLocaleString(EN ? 'en-GB' : 'de-DE', { timeZone: 'Europe/Berlin' });
		g('Eingegangen am').value = at;
		g('_autoresponse').value = EN
			? 'I received your withdrawal on ' + at + ' (Berlin time).\n\nName: ' + g('Name').value + '\nOrder: ' + g('Bestellnummer').value + '\nContent: I withdraw from the contract for the purchase of this voucher.\n\nAydan Lig\'on · SmileyFoxyPortraits'
			: 'Dein Widerruf ist am ' + at + ' Uhr bei mir eingegangen.\n\nName: ' + g('Name').value + '\nBestellung: ' + g('Bestellnummer').value + '\nInhalt: Hiermit widerrufe ich den Vertrag über den Kauf dieses Gutscheins.\n\nAydan Lig\'on · SmileyFoxyPortraits';
	});
})();
