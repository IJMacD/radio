import { StreamAudioContext as AudioContext } from 'web-audio-engine'
import lame from 'lame';
import fs from 'fs';
import path from 'path';
import { getBlockInfo, getSubBlockValues } from './blocks.js';
import Icecast from './icecast.js';

const icecast = new Icecast({
    host: process.env.ICECAST_HOST || 'localhost',
    port: +(process.env.ICECAST_PORT || 8000),
    mount: process.env.ICECAST_MOUNT || '/birdsong',
    username: process.env.ICECAST_USERNAME || 'source',
    password: process.env.ICECAST_PASSWORD || 'hackme',
    name: 'Birdsong Radio',
    genre: 'Nature',
    description: 'A stream of birdsong and natural sounds.'
});

icecast.connect((client) => {
    console.log('Starting audio stream to Icecast server...');

    const audioCtx = new AudioContext({
        sampleRate: 44100,
        numberOfChannels: 2,
        float: true
    });

    const encoder = new lame.Encoder({
        channels: 2,
        bitDepth: 32,
        sampleRate: 44100,
        float: true
    });

    audioCtx.pipe(encoder);
    audioCtx.resume();

    // Pipe the encoder output to the Icecast client
    encoder.pipe(client);

    // Start generating audio
    runNoise(audioCtx)
    runBlockSoundEffects(audioCtx)

    setInterval(() => runNoise(audioCtx), 30000);
    setInterval(() => runBlockSoundEffects(audioCtx), 60000);

}, (err) => {
    console.error('Failed to connect to Icecast server:', err);
    process.exit(1);
}, () => {
    console.log('Icecast connection ended.');
    process.exit(1);
});

const soundEffects = [
    {path:"day/long/268953__harryscary__cicada-insects-8_25_13-10_09-pm.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/auissie-whipbird-66759.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/bird-chirping-144336.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/bird-chrip-126647.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/bird-sound-249237.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/bird-sounds-151468.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/bird-voices-7716.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/bird-whispers-among-the-branches-352230.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/bird-whistling-in-the-forest-215441.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/birds-and-frogs-382495.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/black-drongo-bird-chirping-187519.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/bright-bird-chirping-landscape-403202.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/butcher-bird-singing-16757.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/cicada-indian-insect-sound-31448.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/cricket-chirp-56209.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/cuckoo-bird-287909.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/forest-ambient-afternoon-55117.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/forest-bird-harmonies-258412.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/insect-chirping-01-32552.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/jungle-crickets-noise-408791.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/mountain-morning-birds-362885.wav",weight:50,long:true,nightWeight:1},
    {path:"day/long/waterfall-and-birds-benedita-park-01-346003.wav",weight:50,long:true,nightWeight:1},
    {path:"day/short/amsel-morgengesang-kurz-200296.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/amsel-und-kohlmeise-morgenruf-200297.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/anime-cicadas-chirping-satisfying-261810.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/bird-327231.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/bird-333090.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/bird-335687.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/bird-64766.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/bird-chirp-88706.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/bird-chirps-343624.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/bird-sound-2-370343.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/bird-sound-370342.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/bird-sound-in-a-forest-309240.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/bird-sound-in-taiwan-forest-244924.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/birds-chirping-75156.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/birds-chirping-no1-288529.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/birds-singing-in-a-forest-309239.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/birds-sound-in-a-forest-310300.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/birdscall-2-392188.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/birdsong-343280.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/birdsong-in-winter-forest-68568.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/birdsong2-43828.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/blackbird_-birds_-city_-dawn-03-305810.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/cardinal-37075.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/chak-chak-chak-chak-393127.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/chicharra1-61056.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/cicadas-breeding-call-244816.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/crowing-rooster_animal-sound-230230.wav",weight:1,long:false,nightWeight:1},
    {path:"day/short/distant-peacock-call-220345.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/fx_grillosperdidosilencio-409526.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/hawkcrybirdext-83866.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/kookaburra-and-crickets-audio-288366.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/krucifix-productions-extinct-bird-chirp-47159.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/magpie-calls-393136.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/nearby-peacock-call-220346.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/pacific-wren-song-125747.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/perkutut-bird-of-java-337019.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/relaxing-bird-ambience-383855.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/single-bird-40126.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/solo-bird-chirping-274389.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/sound_of_goldfinch_bird_3-235791.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/sound_of_nightingale_bird_1-235824.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/sound_of_robin_bird_1-235320.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/sound-effect-birdsong-374645.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/starling-bird-twitter-82803.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/voice-of-dove-bird-8601.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/western-meadowlark-song-323412.wav",weight:50,long:false,nightWeight:1},
    {path:"day/short/wock-wock-wock-393125.wav",weight:50,long:false,nightWeight:1},
]

const longSoundEffects = soundEffects.filter(se => se.long);
const shortSoundEffects = soundEffects.filter(se => !se.long);

const noiseContext = {};

/**
 * @param {AudioContext} audioCtx
 */
function runNoise(audioCtx) {
    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = generateBrownNoiseBuffer(audioCtx, 30, 2, 44100, 0.05, noiseContext);
    noiseSource.connect(audioCtx.destination);
    const nextStart = Math.ceil(audioCtx.currentTime / 30) * 30;
    noiseSource.start(nextStart);
}

const ONE_MINUTE = 60 * 1000;
/**
 * @param {AudioContext} audioCtx
 */
async function runBlockSoundEffects(audioCtx) {
    const now = Date.now();
    const audioCtxNow = audioCtx.currentTime
    const offsetUntilNextMinute = ONE_MINUTE - (now % ONE_MINUTE);
    const nextMinuteStart = now + offsetUntilNextMinute

    const when = audioCtxNow + offsetUntilNextMinute / 1000

    const blockInfo = getBlockInfo(nextMinuteStart);
    const minuteIndex = Math.floor((nextMinuteStart % (30 * ONE_MINUTE)) / ONE_MINUTE);
    const subBlockValues = getSubBlockValues(blockInfo.blockHash, minuteIndex);

    // console.log(`Now: ${new Date(now).toISOString()}`)
    // console.log(`Next minute start: ${new Date(nextMinuteStart).toISOString()}`)
    // console.log(blockInfo)
    // console.log(`Next minute index: ${minuteIndex}`)

    // Play long sound effect based on long sub-block value
    const longIndex = subBlockValues.longSubBlockValue % longSoundEffects.length;
    const selectedLongSoundEffect = longSoundEffects[longIndex];
    console.log(`Playing  long sound effect @ ${new Date(nextMinuteStart).toISOString()}: ${selectedLongSoundEffect.path}`);
    playSoundEffect(audioCtx, selectedLongSoundEffect, when);

    // Play short sound effects based on short sub-block values
    for (let i = 0; i < subBlockValues.shortSubBlockValues.length; i++) {
        const shortIndex = subBlockValues.shortSubBlockValues[i] % shortSoundEffects.length;
        const selectedShortSoundEffect = shortSoundEffects[shortIndex];
        console.log(`Playing short sound effect @ ${new Date(nextMinuteStart + i * 10000).toISOString()}: ${selectedShortSoundEffect.path}`);
        playSoundEffect(audioCtx, selectedShortSoundEffect, when + i * 10);
    }
}

/**
 * @param {AudioContext} audioCtx
 * @param {{path: string;weight: number;long: boolean;nightWeight: number;}} soundEffect
 * @param {number} [when] 
 */
async function playSoundEffect(audioCtx, soundEffect, when = undefined) {
    const soundEffectBuffer = await audioBufferFromFile(audioCtx, path.join(import.meta.dirname, 'assets/', soundEffect.path));
    const soundEffectSource = audioCtx.createBufferSource();
    soundEffectSource.buffer = soundEffectBuffer;
    soundEffectSource.connect(audioCtx.destination);
    soundEffectSource.start(when);
}


/**
 * @param {AudioContext} audioCtx
 * @param {string} filePath
 */
function audioBufferFromFile(audioCtx, filePath) {
    const fileBuffer = fs.readFileSync(filePath);
    
    return audioCtx.decodeAudioData(fileBuffer.buffer);
}

/**
 * @param {AudioContext} audioCtx
 * @param {number} [durationSeconds=1]
 * @param {number} [channels=1]
 * @param {number} [sampleRate=44100]
 * @param {number} [amplitude=0.5]
 * @param {{lastOut?: number[]}} [context={}] Allows continuous noise without clicks
 */
function generateBrownNoiseBuffer(audioCtx, durationSeconds = 1, channels = 1, sampleRate = 44100, amplitude = 0.5, context = {}) {
    const frameCount = durationSeconds * sampleRate;
    const audioBuffer = audioCtx.createBuffer(channels, frameCount, sampleRate);

    if (!context.lastOut) { 
        context.lastOut = new Array(channels).fill(0.0);
    }

    for (let channel = 0; channel < channels; channel++) {
        const nowBuffering = audioBuffer.getChannelData(channel);
        let lastOut = context.lastOut[channel];
        for (let i = 0; i < frameCount; i++) {
            const white = (Math.random() * 2 - 1) * amplitude;
            nowBuffering[i] = (lastOut + (0.02 * white)) / 1.02;
            lastOut = nowBuffering[i];
            nowBuffering[i] *= 3.5; // (roughly) compensate for gain
        }
        context.lastOut[channel] = lastOut;
    }

    return audioBuffer;
}