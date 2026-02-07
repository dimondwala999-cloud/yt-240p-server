const express = require('express');
const ytdl = require('@distube/ytdl-core');
const ffmpeg = require('fluent-ffmpeg');
const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => res.send('২৪০p সার্ভার অ্যাপের জন্য রেডি!'));

app.get('/download', async (req, res) => {
    try {
        const url = req.query.url;
        // --- মূল পরিবর্তন এখানেই ---
        // কুকি এখন আর Environment থেকে নেওয়া হচ্ছে না, সরাসরি অ্যাপের রিকোয়েস্ট থেকে নেওয়া হচ্ছে
        const cookieFromApp = req.headers.cookie || ''; 
        const userAgentFromApp = req.headers['user-agent'] || 'Mozilla/5.0';

        if (!ytdl.validateURL(url)) return res.status(400).send('লিংক ভুল!');

        const requestOptions = {
            headers: {
                cookie: cookieFromApp, // অ্যাপের পাঠানো কুকি ব্যবহার করা হচ্ছে
                'User-Agent': userAgentFromApp
            }
        };

        const info = await ytdl.getInfo(url, { requestOptions });
        const title = info.videoDetails.title.replace(/[^\w\s]/gi, '');

        const videoFormat = ytdl.chooseFormat(info.formats, { quality: '133' });
        let audioFormat = ytdl.chooseFormat(info.formats, { quality: '139' });
        if (!audioFormat) audioFormat = ytdl.chooseFormat(info.formats, { quality: 'lowestaudio' });

        if (!videoFormat || !audioFormat) return res.send('এই ভিডিওতে ২৪০p নেই ভাই!');

        res.header('Content-Disposition', `attachment; filename="${title}_240p.mp4"`);

        ffmpeg()
            .input(ytdl(url, { format: videoFormat, requestOptions }))
            .input(ytdl(url, { format: audioFormat, requestOptions }))
            .format('mp4')
            .outputOptions(['-c:v copy', '-c:a aac', '-movflags frag_keyframe+empty_moov'])
            .pipe(res, { end: true });

    } catch (err) {
        console.error(err);
        // অ্যাপকে জানানোর জন্য একটা নির্দিষ্ট এরর মেসেজ পাঠানো হচ্ছে
        res.status(500).send('সার্ভার ব্লক হয়েছে! সম্ভবত কুকিজ এক্সপায়ার হয়ে গেছে। অ্যাপের ডেটা ক্লিয়ার করে আবার লগইন করুন।');
    }
});

app.listen(port, () => console.log(`Server on ${port}`));