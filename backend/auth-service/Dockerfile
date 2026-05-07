FROM node:20-slim
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
# Install dependencies
RUN npm install
COPY . .
# Generate Prisma Client
RUN npx prisma generate
# We don't prune dev dependencies because we need prisma to push migrations if needed, but in production we can optimize.
EXPOSE 3003
# For auth service, we might want to run migrations before starting
CMD ["sh", "-c", "npx prisma db push && node src/index.js"]
