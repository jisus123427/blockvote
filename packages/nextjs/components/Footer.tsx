"use client";

import Link from "next/link";
import { hardhat } from "viem/chains";
import { ChartBarSquareIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { SwitchTheme } from "~~/components/SwitchTheme";
import { Faucet } from "~~/components/scaffold-eth";
import { useTargetNetwork } from "~~/hooks/scaffold-eth/useTargetNetwork";

export const Footer = () => {
  const { targetNetwork } = useTargetNetwork();
  const isLocalNetwork = targetNetwork.id === hardhat.id;

  return (
    <footer className="bg-base-100 border-t border-base-300">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                <ChartBarSquareIcon className="h-7 w-7" />
              </div>

              <span className="text-xl font-bold">
                Block<span className="text-blue-500">Vote</span>
              </span>
            </Link>

            <p className="text-sm opacity-60 leading-relaxed mt-4 max-w-sm">
              Децентрализованная платформа для создания голосований и прозрачного учёта голосов с использованием
              блокчейна Ethereum.
            </p>
          </div>

          <div>
            <h3 className="font-bold mb-4">Навигация</h3>

            <div className="flex flex-col items-start gap-3 text-sm">
              <Link href="/" className="hover:text-blue-500">
                Главная
              </Link>

              <Link href="/polls" className="hover:text-blue-500">
                Все голосования
              </Link>

              <Link href="/create" className="hover:text-blue-500">
                Создать голосование
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-4">Информация</h3>

            <div className="flex flex-col items-start gap-3 text-sm">
              <a
                href="https://github.com/jisus123427/blockvote"
                target="_blank"
                rel="noreferrer"
                className="hover:text-blue-500"
              >
                Исходный код на GitHub
              </a>

              <span className="opacity-60">Ethereum · Solidity · Next.js</span>

              <span className="opacity-60">Scaffold-ETH 2 · Hardhat</span>

              {isLocalNetwork && (
                <Link href="/debug" className="hover:text-blue-500">
                  Отладка смарт-контракта
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-base-300 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm opacity-60">© 2026 BlockVote. Учебный проект.</span>

          <div className="flex items-center flex-wrap justify-center gap-3">
            {isLocalNetwork && (
              <>
                <Faucet />

                <Link href="/blockexplorer" className="btn btn-outline btn-sm gap-2">
                  <MagnifyingGlassIcon className="h-4 w-4" />
                  Block Explorer
                </Link>
              </>
            )}

            <SwitchTheme />
          </div>
        </div>
      </div>
    </footer>
  );
};
