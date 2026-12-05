import type { H3Event } from "h3";

export default defineEventHandler(async (event: H3Event<globalThis.EventHandlerRequest>) => {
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
    const body1:string = await res1.text();
    const trimed = body1.replaceAll("&amp;", "&");
    const videoURL = trimed.slice(118, trimed.indexOf("\" rel=\"nofollow noreferrer"));

    const res2 = await fetch(videoURL);
    const body2 = await res2.arrayBuffer();

    return body2
});