"use client";

import { VulnBlog } from "./VulnBlog";
import { VulnComments } from "./VulnComments";
import { UserPortal } from "./UserPortal";
import { VulnFileShare } from "./VulnFileShare";
import { VulnTransfer } from "./VulnTransfer";
import { VulnFetch } from "./VulnFetch";
import { VulnPing } from "./VulnPing";
import { FallbackMock } from "./FallbackMock";

type GetToken = () => Promise<string | null>;

type Props = {
  slug: string;
  difficulty: string;
  getToken: GetToken;
};

export function MockSite({ slug, difficulty, getToken }: Props) {
  return (
    <div className="h-full min-h-full w-full">
  {(() => {
  switch (slug) {
    case "sql-injection":
      return <VulnBlog difficulty={difficulty} getToken={getToken} />;
    case "xss":
      return <VulnComments difficulty={difficulty} getToken={getToken} />;
    case "idor":
      return <UserPortal difficulty={difficulty} getToken={getToken} />;
    case "path-traversal":
      return <VulnFileShare difficulty={difficulty} getToken={getToken} />;
    case "csrf":
      return <VulnTransfer difficulty={difficulty} getToken={getToken} />;
    case "ssrf":
      return <VulnFetch difficulty={difficulty} getToken={getToken} />;
    case "command-injection":
      return <VulnPing difficulty={difficulty} getToken={getToken} />;
    default:
      return <FallbackMock slug={slug} difficulty={difficulty} getToken={getToken} />;
  }
  })()}
    </div>
  );
}
