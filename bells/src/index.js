import fs from 'fs';
import path from 'path';
import Icecast from './icecast.js';

const icecast = new Icecast({
    host: process.env.ICECAST_HOST || 'localhost',
    port: +(process.env.ICECAST_PORT || 8000),
    mount: process.env.ICECAST_MOUNT || '/bells',
    username: process.env.ICECAST_USERNAME || 'source',
    password: process.env.ICECAST_PASSWORD || 'hackme',
    name: 'Ships Bells Radio',
    genre: 'Bells',
    description: 'This station plays ships bells throughout the watch.',
    bitDepth: 32,
    float: true,
});

/**
 * @type {AudioBuffer}
 */
let bell1Buffer
/**
 * @type {AudioBuffer}
 */
let bell2Buffer;

icecast.connect(async (audioCtx) => {
    bell1Buffer = await audioBufferFromWavFile(audioCtx, path.join(import.meta.dirname, 'assets/1bells.wav'));
    bell2Buffer = await audioBufferFromWavFile(audioCtx, path.join(import.meta.dirname, 'assets/2bells.wav'));

    run(audioCtx)

    setInterval(() => run(audioCtx), 60 * 1000)
}, (error) => {
    console.error('Socket error:', error);
    process.exit(1);

}, () => {
    console.log('Disconnected from server.');
    process.exit(1);
})


const BELL_INTERVAL = 30 * 60 * 1000; // 30 minutes in milliseconds
const WATCH_INTERVAL = 4 * 60 * 60 * 1000; // 4 hours in milliseconds

/**
 * Schedule the next bell strike
 * @param {AudioContext} audioCtx
 */
function run(audioCtx) {
    const now = Date.now();
    const nextBellIn = BELL_INTERVAL - (now % BELL_INTERVAL);
    
    if (nextBellIn < 60 * 1000) {
        // Next bell is less than a minute away, schedule it

        const bellCount = Math.floor((now % WATCH_INTERVAL) / BELL_INTERVAL) + 1;

        console.log(`Playing ${bellCount} bell${bellCount > 1 ? 's' : ''}...`);
        playBells(audioCtx, bellCount, audioCtx.currentTime + nextBellIn / 1000);
    }
}

/**
 * @param {AudioContext} audioCtx
 * @param {number} n number of bells to play
 * @param {number} when time to start playing
 */
function playBells(audioCtx, n, when) {
    let offset = 0
    for (let i = n; i > 0; i-=2) {
        const source = audioCtx.createBufferSource();
        if (i === 1) {
            source.buffer = bell1Buffer;
        } else {
            source.buffer = bell2Buffer;
        }
        source.connect(audioCtx.destination);
        source.start(when + offset);
        offset += 2.0;
    }
}

/**
 * @param {AudioContext} audioCtx
 * @param {string} filePath
 */
function audioBufferFromWavFile(audioCtx, filePath) {
    const fileBuffer = fs.readFileSync(filePath);
    
    return audioCtx.decodeAudioData(fileBuffer.buffer);
}