import type { H3Event } from "h3";

export default defineEventHandler(async (event: H3Event<globalThis.EventHandlerRequest>) => {
    console.log('>>> Handler function entered successfully!');

    try {
        setResponseHeaders(event, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Content-Type': 'video/mp4'
        });

        const query = getQuery(event);
        console.log('Received query:', query);

        const yid: string = Array.isArray(query.yid) ? query.yid[0] : query.yid;
        console.log('Extracted yid:', yid);

        if (!yid || typeof yid !== 'string' || yid.trim() === '') {
            throw createError({
                statusCode: 400,
                statusMessage: 'Invalid or missing yid parameter',
            });
        }

        const res1 = await fetch("https://turboscribe.ai/_htmx/NCN20gAEkZMBzQPXkQc", {
            method: "POST",
            headers: {
                "content-type": "application/json",
            },
            body: JSON.stringify({
                "url": `https://www.youtube.com/watch?v=${yid}`
            }),
        });
        const body1: string = await res1.text();
        console.log('TurboScribe response body1:', body1);

        const trimed = body1.replaceAll("&amp;", "&");
        
        const targetIndex = trimed.indexOf("\" rel=\"nofollow noreferrer");
        if (targetIndex === -1) {
            throw createError({
                statusCode: 500,
                statusMessage: `Failed to parse video URL from response body. Response was: ${body1.slice(0, 200)}`, // 先頭200文字をログメッセージに含める
            });
        }

        const videoURL = trimed.slice(118, targetIndex);
        if (!videoURL || !videoURL.startsWith('http')) {
            throw createError({
                statusCode: 500,
                statusMessage: `Extracted video URL is invalid: "${videoURL}"`,
            });
        }

        const res2 = await fetch(videoURL);
        const body2 = await res2.arrayBuffer();

        return body2;

    } catch (error: any) {
        console.error('>>> Catched error inside handler:', error);
        throw error;
    }
});