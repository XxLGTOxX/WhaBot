const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');

const qrcode = require('qrcode-terminal');
const userRegistry = require('./userRegistry');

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
    const userId = message.from;

    // Commands that don't require authentication
    if (message.body.startsWith("!register")) {
        const parts = message.body.split(" ");
        if (parts.length === 2) {
            const password = parts[1];
            try {
                await userRegistry.register(userId, password);
                message.reply("✅ Registration successful! You can now !login");
            } catch (error) {
                message.reply(`❌ Registration failed: ${error.message}`);
            }
        } else {
            message.reply("Usage: !register <password>");
        }
        return;
    }

    if (message.body.startsWith("!login")) {
        const parts = message.body.split(" ");
        if (parts.length === 2) {
            const password = parts[1];
            try {
                await userRegistry.login(userId, password);
                message.reply("✅ Login successful! All commands unlocked.");
            } catch (error) {
                message.reply(`❌ Login error: ${error.message}`);
            }
        } else {
            message.reply("Usage: !login <password>");
        }
        return;
    }

    // Check authentication for all other commands
    if (!userRegistry.isAuthenticated(userId)) {
        if (message.body.startsWith("!") || ["ping", "que", "carnita asada"].includes(message.body.toLowerCase())) {
            message.reply("Access Denied. Please !register <password> or !login <password> first.");
        }
        return;
    }

    // Authenticated Commands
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
    } else if (message.body.toLowerCase() === "que") {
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
    } else if (message.body.toLowerCase() === "carnita asada") {
        const url =
            "https://images7.memedroid.com/images/UPLOADED947/5bd53e2814909.jpeg";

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
    } else if (message.body.toLowerCase() === "!logout") {
        userRegistry.logout(userId);
        message.reply("👋 Logged out successfully.");
    }
});

client.initialize();
