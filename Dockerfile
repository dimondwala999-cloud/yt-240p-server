FROM node:18-bullseye-slim

# ১. সার্ভারে ভিডিও জোড়া লাগানোর মেশিন (FFmpeg) ইন্সটল
RUN apt-get update && apt-get install -y ffmpeg

# ২. ফোল্ডার সেটআপ
WORKDIR /app

# ৩. প্যাকেজ ফাইল কপি
COPY package*.json ./

# ৪. লাইব্রেরি ইন্সটল
RUN npm install

# ৫. বাকি সব ফাইল কপি
COPY . .

# ৬. সার্ভার পোর্ট ওপেন
EXPOSE 3000

# ৭. রান কমান্ড
CMD ["node", "index.js"]