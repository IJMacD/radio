import net from 'net';
import { StreamAudioContext as AudioContext } from 'web-audio-engine'
import lame from 'lame';
import fs from 'fs';
import path from 'path';

const audioCtx = new AudioContext({float: true})

var encoder = lame.Encoder({channels: 2, bitDepth: 32, sampleRate: 44100, float: true });
audioCtx.pipe(encoder)
audioCtx.resume()

const bell1Buffer = await audioBufferFromWavFile(audioCtx, path.join(import.meta.dirname, 'assets/1bells.wav'));
const bell2Buffer = await audioBufferFromWavFile(audioCtx, path.join(import.meta.dirname, 'assets/2bells.wav'));

const BELL_INTERVAL = 30 * 60 * 1000; // 30 minutes in milliseconds
const WATCH_INTERVAL = 4 * 60 * 60 * 1000; // 4 hours in milliseconds
/**
 * Schedule the next bell strike
 */
function run () {
    const now = Date.now();
    const nextBellIn = BELL_INTERVAL - (now % BELL_INTERVAL);
    
    if (nextBellIn < 60 * 1000) {
        // Next bell is less than a minute away, schedule it

        const bellCount = Math.floor((now % WATCH_INTERVAL) / BELL_INTERVAL) + 1;

        console.log(`Playing ${bellCount} bell${bellCount > 1 ? 's' : ''}...`);
        playBells(audioCtx, bellCount, audioCtx.currentTime + nextBellIn / 1000);
    }

    setTimeout(() => {
        run()
    }, 60000);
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

const host = process.env.ICECAST_HOST || 'localhost';
const port = process.env.ICECAST_PORT || 8000;
const username = process.env.ICECAST_SOURCE_USERNAME || 'source';
const password = process.env.ICECAST_SOURCE_PASSWORD || 'hackme';
const auth = Buffer.from(`${username}:${password}`).toString('base64');
const mount = process.env.ICECAST_MOUNT || '/bells';

const client = net.createConnection({ port, host }, () => {
    console.log('Connected to server!');
    client.write(`PUT ${mount} HTTP/1.1
Content-Type: audio/mpeg
Authorization: Basic ${auth}
Ice-Name: Ships Bells Radio
Ice-Genre: Bells
Ice-Private: 0
Ice-Public: 0
Ice-Description: This station plays ship bells throughout the watch.
Ice-Audio-Info: ice-samplerate=44100;ice-channels=2

`);

    encoder.pipe(client)

    run()
});

client.on('end', () => {
    console.log('Disconnected from server.');
    process.exit(1);
});

client.on('error', (err) => {
    console.error('Socket error:', err);
    process.exit(1);
});

/**
 * @param {AudioContext} audioCtx
 * @param {string} filePath
 * @param {number} numChannels
 * @param {number} sampleRate
 */
function audioBufferFromRawFile(audioCtx, filePath, numChannels = 1, sampleRate = 44100) {
    const fileBuffer = fs.readFileSync(filePath);
    const audioBuffer = audioCtx.createBuffer(
        numChannels,
        fileBuffer.byteLength / (Float32Array.BYTES_PER_ELEMENT * numChannels),
        sampleRate,
    );

    const fileBufferView = new Float32Array(fileBuffer.buffer);

    for (let channel = 0; channel < numChannels; channel++) {
        const nowBuffering = audioBuffer.getChannelData(channel);
        for (let i = 0; i < audioBuffer.length; i++) {
            nowBuffering[i] = fileBufferView[i * numChannels + channel];
        }
    }

    return audioBuffer;
}
/**
 * @param {AudioContext} audioCtx
 * @param {string} filePath
 */
function audioBufferFromWavFile(audioCtx, filePath) {
    const fileBuffer = fs.readFileSync(filePath);
    
    return audioCtx.decodeAudioData(fileBuffer.buffer);
}