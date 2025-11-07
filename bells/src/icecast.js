import net from 'net';
import { StreamAudioContext as AudioContext } from 'web-audio-engine'
import lame from 'lame'

const contentTypes = {
    'mp3': "audio/mpeg",
    'ogg': "audio/ogg",
}

class Icecast {
    /**
     * @param {object} options
     * @param {string} [options.host]
     * @param {number} [options.port]
     * @param {string} [options.mount]
     * @param {string} [options.username]
     * @param {string} [options.password]
     * @param {string} [options.name]
     * @param {string} [options.genre]
     * @param {string} [options.description]
     * @param {number} [options.sampleRate]
     * @param {number} [options.channels]
     * @param {number} [options.bitDepth]
     * @param {boolean} [options.float]
     * @param {string} [options.encoding]
     */
    constructor(options) {
        this.options = {
            ...options,
            name: options.name || "Radio",
            genre: options.genre || "Various",
            description: options.description || "This is a radio stream",
            channels: options.channels || 2,
            bitDepth: options.bitDepth || 32,
            sampleRate: options.sampleRate || 44100,
            float: typeof options.float === "boolean" ? options.float : true,
            encoding: options.encoding || "mp3"
        };

        if (this.options.encoding !== "mp3") {
            throw Error(`Encoding type '${this.options.encoding}' not supported`)
        }
    }

    /**
     * @param {(client: AudioContext) => void} onConnect
     * @param {(error: Error) => void} onError
     * @param {() => void} onEnd
     */
    connect(onConnect, onError, onEnd) {
        const { host, port, mount, username, password, name, genre, description, sampleRate, channels, encoding } = this.options;
        const auth = Buffer.from(`${username}:${password}`).toString('base64');

        const contentType = contentTypes[encoding];

        const client = net.createConnection({ port, host }, () => {
            console.log('Connected to Icecast server!');
            client.write(`PUT ${mount} HTTP/1.1
Content-Type: ${contentType}
Authorization: Basic ${auth}
Ice-Name: ${name}
Ice-Genre: ${genre}
Ice-Private: 0
Ice-Public: 0
Ice-Description: ${description}
Ice-Audio-Info: ice-samplerate=${sampleRate};ice-channels=${channels}

`);
        });

        client.on('data', (data) => {
            const response = data.toString();
            if (response.includes('200 OK')) {
                console.log('Authentication successful, starting audio stream...');

                const { channels, bitDepth, sampleRate, float } = this.options
                const audioCtx = new AudioContext({ numberOfChannels: channels, bitDepth, sampleRate, float });

                const encoder = new lame.Encoder({ channels, bitDepth, sampleRate, float });

                audioCtx.pipe(encoder);
                audioCtx.resume();

                // Pipe the encoder output to the Icecast client
                encoder.pipe(client);

                // Hand off the AudioContext object to the consumer
                onConnect(audioCtx)
            } else {
                console.error('Authentication failed or unexpected response from server:');
                console.error(response);
                client.end();
                onError(new Error('Authentication failed'));
            }
        });

        client.on('end', () => {
            console.log('Disconnected from Icecast server.');
            onEnd();
        });

        client.on('error', (err) => {
            console.error('Socket error:', err);
            onError(err);
        });
    }
}

export default Icecast;