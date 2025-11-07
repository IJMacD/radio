import net from 'net';

class Icecast {
    /**
     * @param {object} options
     * @param {string} options.host
     * @param {number} options.port
     * @param {string} options.mount
     * @param {string} options.username
     * @param {string} options.password
     * @param {string} options.name
     * @param {string} options.genre
     * @param {string} options.description
     */
    constructor(options) {
        this.options = options; 
    }

    /**
     * @param {(client: net.Socket) => void} onConnect
     * @param {(error: Error) => void} onError
     * @param {() => void} onEnd
     */
    connect(onConnect, onError, onEnd) {
        const { host, port, mount, username, password, name, genre, description } = this.options;
        const auth = Buffer.from(`${username}:${password}`).toString('base64');

        const client = net.createConnection({ port, host }, () => {
            console.log('Connected to Icecast server!');
            client.write(`PUT ${mount} HTTP/1.1
Content-Type: audio/mpeg
Authorization: Basic ${auth}
Ice-Name: ${name || 'Radio'}
Ice-Genre: ${genre || 'Various'}
Ice-Private: 0
Ice-Public: 0
Ice-Description: ${description || 'This is a radio stream.'}
Ice-Audio-Info: ice-samplerate=44100;ice-channels=2

`);
        });

        client.on('data', (data) => {
            const response = data.toString();
            if (response.includes('200 OK')) {
                console.log('Authentication successful, starting audio stream...');
                onConnect(client);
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