FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Create necessary directories
RUN mkdir -p database uploads

# Expose port
EXPOSE 3001

# Start the server
CMD ["node", "src/index.js"]
