import Icecast from './icecast.js';
import { IcecastAudioContext } from './icecast-audioctx.js';

import { Orca } from "@picovoice/orca-node";

const ONE_MINUTE = 60 * 1000

const orca = new Orca(process.env.ORCA_ACCESS_KEY);

const icecast = new Icecast({
    host: process.env.ICECAST_HOST || 'localhost',
    port: +(process.env.ICECAST_PORT || 8000),
    mount: process.env.ICECAST_MOUNT || '/clock',
    username: process.env.ICECAST_USERNAME || 'source',
    password: process.env.ICECAST_PASSWORD || 'hackme',
    name: 'Talking Clock',
    genre: 'Spoken Word',
    description: 'The time announced at regular intervals.'
});

const icecastAudioContext = new IcecastAudioContext(icecast, { channels: 1 })

icecastAudioContext.connect((audioCtx) => {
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
        `${d.getHours()} o'clock` :
        `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`

    const result = orca.synthesize(text)

    const buffer = audioCtx.createBuffer(1, result.pcm.length, orca.sampleRate)

    const channelData = buffer.getChannelData(0)
    for (let i = 0; i < channelData.length; i++) {
        channelData[i] = result.pcm[i] / 32768
    }

    const audioBuffer = audioCtx.createBufferSource()
    audioBuffer.buffer = buffer
    audioBuffer.connect(audioCtx.destination)
    audioBuffer.start(audioCtxNow + offsetUntilNextMinute / 1000)

    setTimeout(() => { console.log(`Playing '${text}'`); }, offsetUntilNextMinute)
}