import crypto from 'crypto';

export function getBlockInfo(now=Date.now()) {
    const blockDurationMs = 30 * 60 * 1000; // 30 minutes in milliseconds
    const blockStartTime = now - (now % blockDurationMs);
    const blockIdentifier = blockStartTime / 1000;

    // Calculate sha256 of block identifier
    const blockHash = crypto.createHash('sha256').update(blockIdentifier.toString()).digest('hex');

    // Generate 1920 bits of expanded hash
    let expandedHash = blockHash;
    while (expandedHash.length * 4 < 1920) {
        const hash = crypto.createHash('sha256').update(expandedHash).digest('hex');
        expandedHash += hash;
    }
    const finalBits = expandedHash.slice(0, Math.ceil(1920 / 4)); // Get enough hex characters for 1920 bits

    return {
        blockStartTime: new Date(blockStartTime).toISOString(),
        blockEndTime: new Date(blockStartTime + blockDurationMs).toISOString(),
        blockIdentifier,
        blockHash: finalBits
    };
}

/**
 * 
 * @param {string} blockHash 
 * @param {number} minute 
 * @returns 
 */
export function getSubBlockValues(blockHash, minute) {
    const minuteBits = blockHash.slice(minute * 16, (minute + 1) * 16); // 16 hex characters = 64 bits
    const minuteBinary = BigInt('0x' + minuteBits).toString(2).padStart(64, '0');

    const longSubBlockBits = minuteBinary.slice(0, 5);
    const shortSubBlockBits = [
        minuteBinary.slice(5, 11),
        minuteBinary.slice(11, 17),
        minuteBinary.slice(17, 23),
        minuteBinary.slice(23, 29),
        minuteBinary.slice(29, 35),
        minuteBinary.slice(35, 41),
    ];

    const longSubBlockValue = parseInt(longSubBlockBits, 2);
    const shortSubBlockValues = shortSubBlockBits.map(bits => parseInt(bits, 2));

    return {
        minute: minute + 1,
        longSubBlockValue,
        shortSubBlockValues
    };
}
