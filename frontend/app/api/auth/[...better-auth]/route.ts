import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const handler = toNextJsHandler(auth);

export const GET = async (request: Request) => {
    console.log("Better Auth GET Request:", request.url);
    try {
        const res = await (handler as any).GET(request);
        return res;
    } catch (err: any) {
        console.error("Better Auth GET Error Context:", request.url);
        console.error("Error Message:", err.message);
        console.error("Stack Trace:", err.stack);
        throw err;
    }
}

export const POST = async (request: Request) => {
    console.log("Better Auth POST Request:", request.url);
    try {
        const res = await (handler as any).POST(request);
        return res;
    } catch (err: any) {
        console.error("Better Auth POST Error Context:", request.url);
        console.error("Error Message:", err.message);
        console.error("Stack Trace:", err.stack);
        throw err;
    }
}
