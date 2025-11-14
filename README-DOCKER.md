# Alexa Remote Control HTTP Interface with Docker

A dockerized HTTP interface for controlling Alexa devices through a web API, built with Bun and TypeScript.

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose installed
- An Amazon Alexa refresh token (see [Getting a Refresh Token](#getting-a-refresh-token))

### Setup

1. **Clone and navigate to the project:**
   ```bash
   cd /Users/ayush/dev/alexa/alexa-remote-control
   ```

2. **Configure your refresh token:**

   Edit the `.env` file with your refresh token (already created):
   ```bash
   # The .env file has been created with your token
   # You can edit it if needed:
   nano .env
   ```

3. **Build and run with Docker Compose:**
   ```bash
   docker-compose up -d
   ```

4. **Access the web interface:**

   Open your browser and go to: http://localhost:3000

## 📡 API Endpoints

### Web Interface
- `GET /` - Web UI for controlling Alexa devices

### Health Check
- `GET /health` - Returns server status

### Device Management
- `GET /api/devices` - List all Alexa devices

### Light Control
- `POST /api/light/on` - Turn lights on
- `POST /api/light/off` - Turn lights off

### Media Control
- `POST /api/media/play` - Play media
- `POST /api/media/pause` - Pause media
- `POST /api/media/next` - Next track
- `POST /api/media/prev` - Previous track

### Volume Control
- `POST /api/volume` - Set volume (0-100)
  ```json
  {
    "level": 50,
    "device": "optional-device-name"
  }
  ```

### Text-to-Speech
- `POST /api/speak` - Make Alexa speak text
  ```json
  {
    "text": "Hello from Docker!",
    "device": "optional-device-name"
  }
  ```

### Custom Commands
- `POST /api/command` - Execute any Alexa command
  ```json
  {
    "command": "weather",
    "value": "optional-value",
    "device": "optional-device-name"
  }
  ```

## 🐳 Docker Commands

### Start the service
```bash
docker-compose up -d
```

### Stop the service
```bash
docker-compose down
```

### View logs
```bash
docker-compose logs -f
```

### Rebuild after changes
```bash
docker-compose up -d --build
```

### Execute bash inside container
```bash
docker exec -it alexa-remote-control bash
```

## 🔧 Configuration

### Environment Variables

Edit `.env` file to configure:

- `REFRESH_TOKEN` - Your Alexa refresh token (required)
- `AMAZON` - Amazon domain (default: amazon.com)
- `ALEXA` - Alexa API domain (default: pitangui.amazon.com)
- `TTS_LOCALE` - Text-to-speech locale (default: en-US)
- `PORT` - Server port (default: 3000)

### Regional Settings

For different regions, adjust domains in `.env`:

**Germany:**
```
AMAZON=amazon.de
ALEXA=alexa.amazon.de
TTS_LOCALE=de-DE
```

**UK:**
```
AMAZON=amazon.co.uk
ALEXA=alexa.amazon.co.uk
TTS_LOCALE=en-GB
```

## 🔐 Getting a Refresh Token

1. Install the alexa-cookie-cli tool:
   ```bash
   npm install -g alexa-cookie-cli
   ```

2. Run the tool:
   ```bash
   alexa-cookie-cli -b amazon.com -p amazon.com
   ```

3. Follow the prompts to log in to Amazon

4. Copy the `refreshToken` from the output

5. Add it to your `.env` file

## 💡 Usage Examples

### Using cURL

**Turn light on:**
```bash
curl -X POST http://localhost:3000/api/light/on
```

**Turn light off:**
```bash
curl -X POST http://localhost:3000/api/light/off
```

**Make Alexa speak:**
```bash
curl -X POST http://localhost:3000/api/speak \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello from Docker!"}'
```

**Set volume to 50%:**
```bash
curl -X POST http://localhost:3000/api/volume \
  -H "Content-Type: application/json" \
  -d '{"level": 50}'
```

### Using the Web Interface

1. Open http://localhost:3000
2. Use the interactive buttons to:
   - Control lights
   - Control media playback
   - Adjust volume with slider
   - Make Alexa speak custom text

## 📁 Project Structure

```
alexa-remote-control/
├── server.ts              # Bun/TypeScript HTTP server
├── alexa_remote_control.sh # Alexa control script
├── Dockerfile             # Docker container definition
├── docker-compose.yml     # Docker Compose configuration
├── package.json           # Bun dependencies
├── .env                   # Environment configuration
├── .env.example          # Example environment file
└── data/                  # Persistent data (cookies)
```

## 🔍 Troubleshooting

### Container won't start
- Check Docker logs: `docker-compose logs`
- Verify refresh token is correct in `.env`

### Invalid token error
- Get a new refresh token using alexa-cookie-cli
- Update the `REFRESH_TOKEN` in `.env`
- Restart container: `docker-compose restart`

### Connection refused
- Ensure port 3000 is not in use: `lsof -i :3000`
- Check container is running: `docker ps`
- Check firewall settings

### Commands not working
- Verify device name with `GET /api/devices`
- Check Alexa routines are set up (for automation commands)
- Ensure correct regional settings in `.env`

## 🛠️ Development

### Running locally without Docker

1. Install Bun:
   ```bash
   curl -fsSL https://bun.sh/install | bash
   ```

2. Install dependencies:
   ```bash
   bun install
   ```

3. Run the server:
   ```bash
   bun run server.ts
   ```

### Making changes

1. Edit `server.ts` for API changes
2. Edit `alexa_remote_control.sh` for script changes
3. Rebuild container: `docker-compose up -d --build`

## 📝 License

This project uses the alexa-remote-control script by Alex Loetzimmer.

## 🤝 Contributing

Feel free to open issues or submit pull requests for improvements!