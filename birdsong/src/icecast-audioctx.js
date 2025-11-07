import { StreamAudioContext as AudioContext } from 'web-audio-engine';
import lame from 'lame'

export class IcecastAudioContext {
    /**
     * @param {import('./icecast').default} icecast
     * @param {{channels?: number, bitDepth?: number, sampleRate?: number, float?: boolean}} options
     */
    constructor (icecast, options = {}) {
        this.icecast = icecast
        this.options = {
            channels: options.channels || 2,
            bitDepth: options.bitDepth || 16,
            sampleRate: options.sampleRate || 44100,
            float: typeof options.float === "boolean" ? options.float : false
        }
    }

    /**
     * @param {(audioCtx: AudioContext) => void} onConnect
     * @param {(error: Error) => void} onError
     * @param {() => void} onEnd
     */
    connect (onConnect, onError, onEnd) {
        this.icecast.connect((client) => {
            const { channels, ...o } = this.options
            const audioCtx = new AudioContext({ ...o, numberOfChannels: channels });

            const encoder = new lame.Encoder(this.options);

            audioCtx.pipe(encoder);
            audioCtx.resume();

            // Pipe the encoder output to the Icecast client
            encoder.pipe(client);

            // Hand off the AudioContext object to the consumer
            onConnect(audioCtx)
        }, onError, onEnd);
    }
} 