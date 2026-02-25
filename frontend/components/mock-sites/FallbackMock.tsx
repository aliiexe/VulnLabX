"use client";

import { ChallengeArea } from "@/components/ChallengeArea";

type GetToken = () => Promise<string | null>;

type Props = { slug: string; difficulty: string; getToken: GetToken };

export function FallbackMock({ slug, difficulty, getToken }: Props) {
  return (
    <div className="flex min-h-full h-full w-full flex-col bg-[#f5f5f5] p-6">
      <div className="mx-auto flex-1 max-w-2xl rounded-lg border border-[#e0e0e0] bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-[#333]">Lab: {slug}</h1>
        <p className="mt-2 text-sm text-[#666]">Use the controls below to interact with the challenge.</p>
        <div className="mt-6 [&_.btn-primary]:!bg-[#333] [&_.btn-secondary]:!border-[#ddd] [&_.btn-secondary]:!bg-white [&_.btn-secondary]:!text-[#333] [&_input]:!border-[#ddd] [&_input]:!bg-white [&_input]:!text-[#333] [&_pre]:!bg-[#f5f5f5] [&_pre]:!text-[#333]">
          <ChallengeArea slug={slug} difficulty={difficulty} getToken={getToken} />
        </div>
      </div>
    </div>
  );
}
