import { describe, expect, test, vi } from "vitest";

type AuthResult = { userId: string | null; redirectToSignIn: () => Response };
type AuthHandler = (auth: () => AuthResult, context: { request: Request }) => Response | undefined;

let capturedAuthHandler: AuthHandler | undefined;

vi.mock("@clerk/astro/server", () => ({
	clerkMiddleware: (handler: AuthHandler) => {
		capturedAuthHandler = handler;
		return (_context: unknown, next: () => unknown) => next();
	},
}));

const { blockBadBots, isProtectedRoute, onRequest } = await import("./middleware.js");

const makeRequest = (userAgent: string): Request =>
	new Request("http://localhost/", {
		headers: { "user-agent": userAgent },
	});

describe("blockBadBots", () => {
	test.each([
		["Bytespider", "Mozilla/5.0 (compatible; Bytespider; spider-feedback@bytedance.com)"],
		["AhrefsBot", "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)"],
		["SemrushBot", "Mozilla/5.0 (compatible; SemrushBot-SA/0.97; +http://www.semrush.com/bot.html)"],
		["MJ12bot", "Mozilla/5.0 (compatible; MJ12bot/v1.4.8; http://mj12bot.com/)"],
		["dotbot", "Mozilla/5.0 (compatible; dotbot/1.0; http://www.opensiteexplorer.org/dotbot)"],
		["PetalBot", "Mozilla/5.0 (compatible; PetalBot; +https://aspiegel.com/petalbot)"],
		["Crawlers", "Mozilla/5.0 (compatible; Crawlers/1.0)"],
		["Python-requests", "Python-requests/2.28.0"],
		["meta-externalagent", "meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)"],
	])("blocks %s user agent with 403", async (_botName, userAgent) => {
		const response = blockBadBots(makeRequest(userAgent));
		expect(response).toBeInstanceOf(Response);
		expect(response?.status).toBe(403);
		const text = await response?.text();
		expect(text).toBe("Blocked");
	});

	test.each([
		["Chrome browser", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"],
		["Googlebot", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"],
		["curl", "curl/7.68.0"],
		["empty string", ""],
	])("allows %s user agent", (_label, userAgent) => {
		const response = blockBadBots(makeRequest(userAgent));
		expect(response).toBeUndefined();
	});

	test("blocks when bot string appears in the middle of a user agent", () => {
		const response = blockBadBots(makeRequest("Custom AhrefsBot 2.0 spider"));
		expect(response?.status).toBe(403);
	});
});

const makeUrlRequest = (pathname: string): Request => new Request(`http://localhost${pathname}`);

describe("isProtectedRoute", () => {
	test.each([
		["/api/wishlist"],
		["/api/wishlist/some-slug"],
		["/api/profile"],
		["/api/visits"],
		["/api/visits/some-slug"],
		["/my-roasts"],
	])("protects %s", (pathname) => {
		expect(isProtectedRoute(makeUrlRequest(pathname))).toBe(true);
	});

	test.each([["/"], ["/api/ratings/some-slug"], ["/sign-in"], ["/league-of-roasts"]])(
		"does not protect %s",
		(pathname) => {
			expect(isProtectedRoute(makeUrlRequest(pathname))).toBe(false);
		}
	);
});

describe("clerk auth handler", () => {
	test("redirects signed-out users away from a protected route", () => {
		const redirectResponse = new Response(null, { status: 302 });
		const redirectToSignIn = vi.fn(() => redirectResponse);
		const auth = vi.fn((): AuthResult => ({ userId: null, redirectToSignIn }));

		const result = capturedAuthHandler?.(auth, { request: makeUrlRequest("/my-roasts") });

		expect(redirectToSignIn).toHaveBeenCalled();
		expect(result).toBe(redirectResponse);
	});

	test("lets signed-in users through a protected route", () => {
		const redirectToSignIn = vi.fn();
		const auth = vi.fn((): AuthResult => ({ userId: "user_123", redirectToSignIn }));

		const result = capturedAuthHandler?.(auth, { request: makeUrlRequest("/api/wishlist") });

		expect(redirectToSignIn).not.toHaveBeenCalled();
		expect(result).toBeUndefined();
	});

	test("never checks auth on a public route", () => {
		const auth = vi.fn();

		const result = capturedAuthHandler?.(auth, { request: makeUrlRequest("/league-of-roasts") });

		expect(auth).not.toHaveBeenCalled();
		expect(result).toBeUndefined();
	});
});

describe("onRequest", () => {
	test("blocks bad bots before the auth handler runs", async () => {
		const context = { request: makeRequest("AhrefsBot") };
		const next = vi.fn();

		const result = await onRequest(context as never, next as never);

		expect(result).toBeInstanceOf(Response);
		expect((result as Response).status).toBe(403);
		expect(next).not.toHaveBeenCalled();
	});

	test("delegates allowed requests to the auth handler", async () => {
		const context = { request: makeUrlRequest("/") };
		const next = vi.fn(() => new Response("ok"));

		const result = await onRequest(context as never, next as never);

		expect(next).toHaveBeenCalled();
		expect(await (result as Response).text()).toBe("ok");
	});
});
