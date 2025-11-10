import Icecast from './icecast.js';
import fs from 'fs'
import path from 'path';

const __dirname = import.meta.dirname

const fileBuffer = fs.readFileSync(path.join(__dirname, "assets/data.pcm"))
const pcmData = new Int16Array(fileBuffer.buffer)

/**
 * @type {{ encoding: string, sampleRate: number, channels: number, samples: { text: string, start: number, length: number }[] }}
 */
const sampleIndex = JSON.parse(fs.readFileSync(path.join(__dirname, "assets/index.json"), "utf8"))

const ONE_MINUTE = 60 * 1000

const icecast = new Icecast({
    host: process.env.ICECAST_HOST || 'localhost',
    port: +(process.env.ICECAST_PORT || 8000),
    mount: process.env.ICECAST_MOUNT || '/clock',
    username: process.env.ICECAST_USERNAME || 'source',
    password: process.env.ICECAST_PASSWORD || 'hackme',
    name: 'Talking Clock',
    genre: 'Spoken Word',
    description: 'The time announced at regular intervals.',
    channels: 1,
});

icecast.connect((audioCtx) => {
    console.log('Starting audio stream to Icecast server...');

    // Start generating audio
    
    runClock(audioCtx)

    setInterval(() => runClock(audioCtx), ONE_MINUTE)

}, (err) => {
    console.error('Failed to connect to Icecast server:', err);
    process.exit(1);
}, () => {
    console.log('Icecast connection ended.');
    process.exit(1);
});


/**
 * @param {AudioContext} audioCtx
 */
function runClock (audioCtx) {
    const now = Date.now();
    const audioCtxNow = audioCtx.currentTime
    const offsetUntilNextMinute = ONE_MINUTE - (now % ONE_MINUTE);
    const nextMinuteStart = now + offsetUntilNextMinute
    const d = new Date(nextMinuteStart)

    const text = d.getMinutes() === 0 ?
        (
            d.getHours() === 0 ?
                `midnight` :
                `${d.getHours()} o'clock`
        ) :
        `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`

    const sample = sampleIndex.samples.find(s => s.text === text)

    if (!sample) {
        console.warn(`Could not find sample data for [${text}]`)
        return
    }

    const buffer = audioCtx.createBuffer(1, sample.length, sampleIndex.sampleRate)

    const channelData = buffer.getChannelData(0)
    for (let i = 0; i < channelData.length; i++) {
        channelData[i] = pcmData[sample.start + i] / 32768
    }

    const audioBuffer = audioCtx.createBufferSource()
    audioBuffer.buffer = buffer
    audioBuffer.connect(audioCtx.destination)
    audioBuffer.start(audioCtxNow + offsetUntilNextMinute / 1000)

    setTimeout(() => { console.log(`Playing '${text}'`); }, offsetUntilNextMinute)
}