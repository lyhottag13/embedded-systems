import express from 'express';

import ip from 'ip';

import { morseAlphabet } from './src/morseAlphabet.ts';

import { Gpio } from 'onoff';

// This pin number was found using cat /sys/kernel/debug/gpio
const led = new Gpio(529, 'out');

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.json());

app.listen(3000, () => {
	console.log('Listening!');
});

app.get('/', async (req, res) => {
	res.render('index', { 
		// Lets the client know the light's status.
		light: await getStatus() ? 'ON' : 'OFF',
		// Sends the ip address so that client's GET or POST will always be accurate.
		ip: ip.address()
	});
});

app.get('/toggle', async (req, res) => {
	await toggle();
	const toggled = await getStatus();
	console.log('toggled', toggled);
	res.status(200).json({ toggled });
});

const morses: string[][] = [];
let isPrinting: boolean = false;

app.post('/morse', async (req, res) => {
	console.log(req.body);
	const text: string = req.body.morseText;
	const morseCode = [];
	for (let i = 0; i < text.length; i++) {
		morseCode.push(morseAlphabet.get(text.at(i)!.toUpperCase()) ?? '');
	}
	// Turns off light before morsing because dot might get confused with dash.
	toggle(false);
	morses.push(morseCode);
	console.log('Received morse, remaining:', morses.length);
	await sleep(1000);
	if (!isPrinting) {
		printMorse(morses);
	} else {
	}
	res.status(200);
});

/**
 * 
 * @param arr An array of sequence of . or -, as an array.
 */
async function printMorse(arr: string[][]) {
	isPrinting = true;
	const UNIT = 200;
	while (true) {
		const newSequence = arr.shift();
		if (newSequence === undefined) {
			break;
		}
		const sequenceString = newSequence.join(' ');
		for (let i = 0; i < sequenceString.length; i++) {
			const curr = sequenceString.at(i);
			const next = sequenceString.at(i + 1);
			if (curr === '-') {
				toggle(true);
				await sleep(3 * UNIT);
				toggle(false);
			} else if (curr === '.') {
				toggle(true);
				await sleep(UNIT);
				toggle(false);
			} else if (curr === ' ') {
				await sleep(3 * UNIT);
			}
			// To prevent extra waits on either ends of a letter.
			if (next !== ' ' && curr !== ' ') {
				await sleep(UNIT);
			}
		}
		console.log('Finished Morse, remaining:', arr.length);
		await sleep(UNIT * 15);
	}
	isPrinting = false;
}

async function sleep(ms: number) {
	await new Promise(resolve => { setTimeout(resolve, ms) });
}

async function toggle(): Promise<void>;

async function toggle(on: boolean): Promise<void>;

async function toggle(on?: boolean): Promise<void> {
	if (on === true) {
		led.write(Gpio.HIGH);
	} else if (on === false) {
		led.write(Gpio.LOW);
	} else {
		const currentState = await led.read();
		if (currentState === Gpio.HIGH) {
			led.write(Gpio.LOW);
		} else {
			led.write(Gpio.HIGH);
		}
	}
}

async function getStatus(): Promise<Boolean> {
	if (await led.read() === Gpio.HIGH) {
		return true;
	} else {
		return false;
	}
}