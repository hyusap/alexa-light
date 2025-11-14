FROM oven/bun:1-alpine

# Install bash, curl, jq, and other required tools
RUN apk add --no-cache \
    bash \
    curl \
    jq \
    coreutils

WORKDIR /app

# Copy package files and install dependencies
COPY package.json ./
RUN bun install

# Copy application files
COPY server.ts ./
COPY alexa_remote_control.sh ./

# Make the script executable
RUN chmod +x alexa_remote_control.sh

# Expose port
EXPOSE 3000

# Run the server
CMD ["bun", "run", "server.ts"]