import { Orca } from "@picovoice/orca-node";
import fs from 'fs'

const orca = new Orca(process.env.ORCA_ACCESS_KEY);

class SampleCollector {
    #buffer;
    #bufferSize;
    #bufferCapacity
    #samples = [];

    constructor () {
        this.#bufferCapacity = 2**16
        this.#buffer = new ArrayBuffer(this.#bufferCapacity * Int16Array.BYTES_PER_ELEMENT)
        this.#bufferSize = 0
    }

    /**
     * 
     * @param {string} text 
     * @param {Int16Array} sampleData 
     */
    addSample (text, sampleData) {
        while (sampleData.length > this.#bufferCapacity - this.#bufferSize) {
            this.#bufferCapacity *= 2
            const newBuffer = new ArrayBuffer(this.#bufferCapacity * Int16Array.BYTES_PER_ELEMENT)
            const newArray = new Int16Array(newBuffer)
            newArray.set(new Int16Array(this.#buffer))
            this.#buffer = newBuffer
        }

        const array = new Int16Array(this.#buffer)

        array.set(sampleData, this.#bufferSize)

        this.#samples.push({
            text,
            start: this.#bufferSize,
            length: sampleData.length
        })

        this.#bufferSize += sampleData.length
    }

    getSamples() {
        return this.#samples.slice()
    }

    getSampleData () {
        return new Int16Array(this.#buffer, 0, this.#bufferSize)
    }
}

const sampleCollector = new SampleCollector()
const start = new Date(2025, 0, 1, 0, 0, 0, 0).getTime()

for (let i = 0; i < 24 * 60; i++) {
    const d = new Date(start + i * 60 * 1000)

    const text = d.getMinutes() === 0 ?
        (
            d.getHours() === 0 ?
                `midnight` :
                `${d.getHours()} o'clock`
        ) :
        `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`

    
    const result = orca.synthesize(text)

    sampleCollector.addSample(text, result.pcm)

    console.log(`Added [${text}] with ${result.pcm.length} samples`)
}

const data = sampleCollector.getSampleData()

console.log(`Sample data length: ${data.length} (${data.byteLength} bytes)`)

fs.writeFileSync("data.pcm", data, "binary")

const index = {
    encoding: "Signed 16-bit PCM",
    sampleRate: orca.sampleRate,
    channels: 1,
    samples: sampleCollector.getSamples()
}

fs.writeFileSync("index.json", JSON.stringify(index), "utf8")