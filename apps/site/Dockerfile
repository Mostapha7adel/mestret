FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
COPY apps/site/package.json ./apps/site/package.json
RUN npm install

COPY . .

WORKDIR /app/apps/site
RUN npm run build

RUN npm install -g serve

EXPOSE 5174
CMD ["serve", "-s", "dist", "-l", "5174"]
