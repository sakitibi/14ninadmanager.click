import type { H3Event } from "h3";
import ytdl from 'ytdl-core';

export default defineEventHandler(async (event: H3Event<globalThis.EventHandlerRequest>) => {
    console.log('>>> Handler function entered successfully!');

    try {
        setResponseHeaders(event, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET',
            'Access-Control-Allow-Headers': 'Content-Type',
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

        const { format = 'mp4' } = getQuery(event);

        const url = `https://www.youtube.com/watch?v=${yid}`;

        const stream = ytdl(url, {
            filter: format === 'mp3' ? 'audioonly' : 'videoandaudio',
        });

        event.node.res.setHeader(
            'Content-Disposition',
            `attachment; filename="${yid}.${format}"`
        );
        event.node.res.setHeader('Content-Type', format === 'mp3' ? 'audio/mpeg' : 'video/mp4');

        return sendStream(event, stream);

    } catch (error: any) {
        console.error('>>> Catched error inside handler:', error);
        throw error;
    }
});