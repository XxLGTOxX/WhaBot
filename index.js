const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');

const qrcode = require('qrcode-terminal');

const client = new Client({
    authStrategy: new LocalAuth()
});

client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('Client is ready!');
});

function caesarCipher(text, shift) {
    return text.toUpperCase().replace(/[A-Z]/g, (char) => {
        let charCode = char.charCodeAt(0);
        // Correcting for negative shifts or shifts > 26
        let normalizedShift = ((shift % 26) + 26) % 26;
        return String.fromCharCode(((charCode - 65 + normalizedShift) % 26) + 65);
    });
}

client.on('message', async (message) => {
    const chat = await message.getChat();

    if (message.body.toLowerCase() === "ping") {
        message.reply("pong");
    } else if (message.body.startsWith("!cypher")) {
        const parts = message.body.split(" ");
        if (parts.length === 3) {
            const word = parts[1];
            const shift = parseInt(parts[2]);
            if (!isNaN(shift)) {
                const result = caesarCipher(word, shift);
                message.reply(result);
            } else {
                message.reply("Invalid shift value. Please use a number.");
            }
        } else {
            message.reply("Usage: !cypher WORD SHIFT");
        }
    } else if (message.body.startsWith("!decypher")) {
        const parts = message.body.split(" ");
        if (parts.length === 3) {
            const word = parts[1];
            const shift = parseInt(parts[2]);
            if (!isNaN(shift)) {
                // Decryption is just encryption with negative shift
                const result = caesarCipher(word, -shift);
                message.reply(result);
            } else {
                message.reply("Invalid shift value. Please use a number.");
            }
        } else {
            message.reply("Usage: !decypher WORD SHIFT");
        }
    } else if (message.body.toLowerCase() === "que"){
        const url =
            "https://images7.memedroid.com/images/UPLOADED574/625f4dd6290b4.jpeg";

        try {
            const media = await MessageMedia.fromUrl(url);

            await client.sendMessage(message.from, media, {
                sendMediaAsSticker: true,

                stickerAuthor: "MyBot",

                stickerName: "Sticker",
            });
        } catch (error) {
            console.error("Failed to send sticker:", error);
            }
    } else if (message.body.toLowerCase() === "carnita asada"){
        const url =
            "https://images7.memedroid.com/images/UPLOADED947/5bd53e2814909.jpeg";

        try{
            const media = await MessageMedia.fromUrl(url);

            await client.sendMessage(message.from, media, {
                sendMediaAsSticker: true,

                stickerAuthor: "MyBot",

                stickerName: "Sticker",
            });
        } catch (error) {
            console.error("Failed to send sticker:", error);
            }
    }
});

client.initialize();