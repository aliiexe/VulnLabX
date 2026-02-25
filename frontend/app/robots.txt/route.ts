/**
 * Decoy: robots.txt (may contain misleading or fake hints in a real CTF).
 */

export function GET() {
  return new Response(
    `User-agent: *\nDisallow: /admin\nDisallow: /.hidden/\n# No flags here.`,
    { headers: { "Content-Type": "text/plain" } }
  );
}
