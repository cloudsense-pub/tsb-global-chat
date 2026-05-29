const WebSocket = require('ws');
const http = require('http');

const PORT = process.env.PORT || 8080;

// HTTP fallback so hosting services know the app is alive
const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('axis.lol Global Chat is online!');
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            if (!data.Sender || !data.Message) return;

            // Strip out any HTML tags to prevent spoofing or rendering bugs
            const cleanSender = data.Sender.replace(/<[^>]*>?/gm, '').substring(0, 20);
            const cleanMessage = data.Message.replace(/<[^>]*>?/gm, '').substring(0, 150);

            // Construct broadcast package
            const payload = JSON.stringify({
                Sender: cleanSender,
                Message: cleanMessage,
                Color: data.Color || [255, 255, 255]
            });

            // Broadcast to all active script users
            wss.clients.forEach((client) => {
                if (client.readyState === WebSocket.OPEN) {
                    client.send(payload);
                }
            });
        } catch (err) {
            console.error('Broadcast error:', err);
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});
