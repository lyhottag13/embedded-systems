const toggleButton = document.getElementById('toggle');
const text = document.getElementById('light-text');
const input = document.getElementById('input');
const morseSubmitButton = document.getElementById('morse-submit');

const address = ip;

function main() {
	morseSubmitButton.addEventListener('click', async () => {
		const morseText = input.value;
		console.log(morseText);
		const response = await axios.post(`${address}/morse`, { morseText });
	});
	toggleButton.addEventListener('click', async () => {
		const response = await axios.get(`${address}/toggle`);
		let lightString;
		if (response.data.toggled === true) {
			lightString = 'ON';
		} else {
			lightString = 'OFF';
		}
		text.textContent = lightString;
	});
}

main();
