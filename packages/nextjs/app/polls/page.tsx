"use client";

import Link from "next/link";
import { VoteActions } from "./_components/VoteActions";
import type { NextPage } from "next";
import { ChartBarIcon, ClipboardDocumentListIcon, PlusCircleIcon, UserCircleIcon } from "@heroicons/react/24/outline";
import { useScaffoldReadContract } from "~~/hooks/scaffold-eth";

const PollsPage: NextPage = () => {
  const {
    data: polls,
    isLoading,
    isError,
    refetch,
  } = useScaffoldReadContract({
    contractName: "BlockVote",
    functionName: "getResults",
  });

  return (
    <main className="min-h-screen bg-base-200">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <h1 className="text-4xl font-bold">Голосования</h1>

            <p className="mt-3 opacity-70">Просматривайте голосования и их результаты в блокчейне Ethereum.</p>
          </div>

          <Link href="/create" className="btn border-none bg-blue-600 text-white hover:bg-blue-700">
            <PlusCircleIcon className="h-5 w-5" />
            Создать голосование
          </Link>
        </div>

        {isLoading && (
          <div className="flex flex-col items-center py-20">
            <span className="loading loading-spinner loading-lg text-blue-500" />
            <p className="mt-4">Загрузка голосований...</p>
          </div>
        )}

        {isError && (
          <div className="alert alert-error">
            <span>Не удалось загрузить голосования.</span>

            <button className="btn btn-sm" onClick={() => refetch()}>
              Повторить
            </button>
          </div>
        )}

        {!isLoading && !isError && polls?.length === 0 && (
          <div className="rounded-2xl border border-base-300 bg-base-100 px-6 py-20 text-center shadow-sm">
            <ClipboardDocumentListIcon className="mx-auto h-20 w-20 text-blue-500" />

            <h2 className="mt-6 text-2xl font-bold">Пока нет голосований</h2>

            <p className="mx-auto mt-3 max-w-md opacity-70">
              Станьте первым пользователем, который создаст голосование на платформе BlockVote.
            </p>

            <Link href="/create" className="btn mt-6 border-none bg-blue-600 text-white hover:bg-blue-700">
              Создать первое голосование
            </Link>
          </div>
        )}

        {!isLoading && !isError && polls && polls.length > 0 && (
          <>
            <div className="mb-6 flex items-center gap-2">
              <ChartBarIcon className="h-6 w-6 text-blue-500" />

              <span className="font-semibold">Всего голосований: {polls.length}</span>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {[...polls].reverse().map(poll => {
                const total = poll.votesFor + poll.votesAgainst;

                const forPercent = total === 0n ? 0 : Number((poll.votesFor * 10000n) / total) / 100;

                const againstPercent = total === 0n ? 0 : 100 - forPercent;

                return (
                  <article
                    key={poll.id.toString()}
                    className="flex flex-col rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm opacity-60">Голосование №{(poll.id + 1n).toString()}</span>

                      <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-600">
                        Открыто
                      </span>
                    </div>

                    <h2 className="my-5 break-words text-xl font-bold">{poll.question}</h2>

                    <div className="mb-6 flex items-center gap-2 text-sm opacity-70">
                      <UserCircleIcon className="h-5 w-5" />

                      <span title={poll.creator}>
                        Автор: {poll.creator.slice(0, 6)}
                        ...
                        {poll.creator.slice(-4)}
                      </span>
                    </div>

                    <div className="mt-auto">
                      <div className="mb-3 flex justify-between font-semibold">
                        <span className="text-green-600">За — {forPercent.toFixed(1)}%</span>

                        <span className="text-red-500">Против — {againstPercent.toFixed(1)}%</span>
                      </div>

                      <div className="flex h-4 overflow-hidden rounded-full bg-base-300">
                        <div
                          className="bg-green-500 transition-all"
                          style={{
                            width: `${forPercent}%`,
                          }}
                        />

                        <div
                          className="bg-red-500 transition-all"
                          style={{
                            width: `${againstPercent}%`,
                          }}
                        />
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-4">
                        <div className="rounded-xl bg-green-500/10 p-4 text-center">
                          <div className="text-2xl font-bold text-green-600">{poll.votesFor.toString()}</div>

                          <div className="text-sm">Голосов за</div>
                        </div>

                        <div className="rounded-xl bg-red-500/10 p-4 text-center">
                          <div className="text-2xl font-bold text-red-500">{poll.votesAgainst.toString()}</div>

                          <div className="text-sm">Голосов против</div>
                        </div>
                      </div>

                      <div className="mt-5 border-t border-base-300 pt-4 text-sm opacity-70">
                        Всего голосов: {total.toString()}
                      </div>

                      <VoteActions
                        key={`${poll.id}`}
                        pollId={poll.id}
                        onVoteSuccess={() => {
                          void refetch();
                        }}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default PollsPage;
