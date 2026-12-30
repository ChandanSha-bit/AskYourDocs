FROM node:20-alpine

WORKDIR /app

# Copy package manifests
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install root, backend, and frontend dependencies
RUN npm install \
    && npm install --prefix backend --legacy-peer-deps \
    && npm install --prefix frontend --legacy-peer-deps

# Copy application source code
COPY . .

# Build backend and frontend applications
RUN npm run build

# Expose default Hugging Face Space port 7860
EXPOSE 7860

ENV PORT=7860
ENV NODE_ENV=production

# Start unified Express full-stack application
CMD ["npm", "start"]
