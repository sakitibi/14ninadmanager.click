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
                "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36 Edg/157.0.0.0",
            },
            body: JSON.stringify({
                "url": `https://www.youtube.com/watch?v=${yid}`
            }),
        });
        console.log('TurboScribe response status:', res1.status, res1.statusText);

        if (!res1.ok) {
            const errorText = await res1.text();
            console.error('TurboScribe error body:', errorText);
            throw createError({
                statusCode: 500,
                statusMessage: `TurboScribe rejected the request with status ${res1.status}`,
            });
        }

        const body1: string = await res1.text();
        console.log('TurboScribe body1 length:', body1 ? body1.length : 'body1 is empty/undefined');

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