"use client";

import Link from "next/link";
import type { NextPage } from "next";
import {
  ArrowRightIcon,
  ChartBarIcon,
  CheckBadgeIcon,
  PlusCircleIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { useScaffoldReadContract } from "~~/hooks/scaffold-eth";

const Home: NextPage = () => {
  const {
    data: polls,
    isLoading,
    isError,
  } = useScaffoldReadContract({
    contractName: "BlockVote",
    functionName: "getResults",
  });

  const totalPolls = polls?.length ?? 0;

  const totalVotes = polls?.reduce((sum, poll) => sum + poll.votesFor + poll.votesAgainst, 0n) ?? 0n;

  const stats = [
    {
      title: "Создано голосований",
      value: totalPolls.toString(),
    },
    {
      title: "Подано голосов",
      value: totalVotes.toString(),
    },
    {
      title: "Голосов с одного адреса на вопрос",
      value: "1",
    },
  ];

  const features = [
    {
      title: "Прозрачность",
      description: "Все голоса и результаты хранятся в блокчейне и доступны для проверки.",
      icon: ChartBarIcon,
    },
    {
      title: "Защита от повторного голосования",
      description: "Смарт-контракт позволяет каждому адресу проголосовать только один раз по каждому вопросу.",
      icon: ShieldCheckIcon,
    },
    {
      title: "Свободное участие",
      description: "Любой пользователь с подключённым кошельком может создать голосование или принять в нём участие.",
      icon: CheckBadgeIcon,
    },
  ];

  return (
    <main className="min-h-screen bg-base-200">
      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-6 py-20 text-center">
          <span className="inline-block rounded-full border border-blue-400/40 bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
            Децентрализованное приложение
          </span>

          <h1 className="mt-6 text-5xl font-bold md:text-7xl">
            Block<span className="text-blue-400">Vote</span>
          </h1>

          <h2 className="mt-5 text-2xl font-semibold">Ваш голос имеет значение</h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-300">
            Создавайте голосования, принимайте участие в принятии решений и наблюдайте за результатами в блокчейне
            Ethereum.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/polls" className="btn border-none bg-blue-600 text-white hover:bg-blue-700">
              Все голосования
              <ArrowRightIcon className="h-5 w-5" />
            </Link>

            <Link href="/create" className="btn border-slate-500 bg-transparent text-white hover:bg-slate-800">
              <PlusCircleIcon className="h-5 w-5" />
              Создать голосование
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="mb-6 text-2xl font-bold">Статистика платформы</h2>

        {isError && <div className="alert alert-error mb-6">Не удалось получить данные смарт-контракта.</div>}

        <div className="grid gap-5 md:grid-cols-3">
          {stats.map((stat, index) => (
            <div key={stat.title} className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
              <p className="text-4xl font-bold text-blue-500">
                {index < 2 && isLoading ? "..." : index < 2 && (isError || !polls) ? "—" : stat.value}
              </p>

              <p className="mt-2 text-sm opacity-70">{stat.title}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <h2 className="mb-6 text-2xl font-bold">Преимущества BlockVote</h2>

        <div className="grid gap-5 md:grid-cols-3">
          {features.map(feature => (
            <div key={feature.title} className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10">
                <feature.icon className="h-7 w-7 text-blue-500" />
              </div>

              <h3 className="text-lg font-bold">{feature.title}</h3>

              <p className="mt-3 text-sm leading-relaxed opacity-70">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-base-300 bg-base-100">
        <div className="mx-auto max-w-6xl px-6 py-10 text-center">
          <h2 className="text-2xl font-bold">Примите участие в голосовании</h2>

          <p className="mt-3 opacity-70">Подключите кошелёк, выберите вопрос и подтвердите транзакцию.</p>

          <Link href="/polls" className="btn mt-5 border-none bg-blue-600 text-white hover:bg-blue-700">
            Перейти к голосованиям
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Home;
