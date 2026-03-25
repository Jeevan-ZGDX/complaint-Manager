# Use official Node.js LTS image
FROM node:18-slim

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm ci --only=production

# Bundle app source
COPY . .

# Ensure uploads and logs exist
RUN mkdir -p uploads
RUN touch logs.json || true

# Expose port
ENV PORT 5000
EXPOSE 5000

# Start the server
CMD [ "node", "server.js" ]
