import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

/**
 * Public routes: no auth required. All other routes require sign-in.
 */
const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/academy",
  "/academy/(.*)",
  "/how-it-works",
  "/api/v1/challenges",
  "/api/v1/challenges/(.*)",
  "/api/v1/academy",
  "/api/v1/academy/(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) return;
  await auth.protect();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|ico|png|svg|jpg|jpeg|gif|webp)$).*)",
  ],
};
