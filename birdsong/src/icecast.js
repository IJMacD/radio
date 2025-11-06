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
        this.client = null;   
    }

    /**
     * @param {(arg0: any) => void} onConnect
     * @param {(arg0: Error) => void} onError
     * @param {() => void} onEnd
     */
    connect(onConnect, onError, onEnd) {
        const { host, port, mount, username, password, name, genre, description } = this.options;
        const auth = Buffer.from(`${username}:${password}`).toString('base64');

        this.client = net.createConnection({ port, host }, () => {
            console.log('Connected to Icecast server!');
            this.client.write(`PUT ${mount} HTTP/1.1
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

        this.client.on('data', (data) => {
            const response = data.toString();
            if (response.includes('200 OK')) {
                console.log('Authentication successful, starting audio stream...');
                onConnect(this.client);
            } else {
                console.error('Authentication failed or unexpected response from server:');
                console.error(response);
                this.client.end();
                onError(new Error('Authentication failed'));
            }
        });

        this.client.on('end', () => {
            console.log('Disconnected from Icecast server.');
            onEnd();
        });

        this.client.on('error', (err) => {
            console.error('Socket error:', err);
            onError(err);
        });
    }
}

export default Icecast;