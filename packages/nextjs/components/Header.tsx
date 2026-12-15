"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { hardhat } from "viem/chains";
import {
  Bars3Icon,
  ChartBarSquareIcon,
  ClipboardDocumentListIcon,
  HomeIcon,
  PlusCircleIcon,
} from "@heroicons/react/24/outline";
import { FaucetButton, RainbowKitCustomConnectButton } from "~~/components/scaffold-eth";
import { useOutsideClick, useTargetNetwork } from "~~/hooks/scaffold-eth";

type HeaderMenuLink = {
  label: string;
  href: string;
  icon?: React.ReactNode;
};

export const menuLinks: HeaderMenuLink[] = [
  {
    label: "Главная",
    href: "/",
    icon: <HomeIcon className="h-5 w-5" />,
  },
  {
    label: "Голосования",
    href: "/polls",
    icon: <ClipboardDocumentListIcon className="h-5 w-5" />,
  },
  {
    label: "Создать голосование",
    href: "/create",
    icon: <PlusCircleIcon className="h-5 w-5" />,
  },
];

export const HeaderMenuLinks = () => {
  const pathname = usePathname();

  return (
    <>
      {menuLinks.map(({ label, href, icon }) => {
        const isActive = pathname === href;

        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-blue-500/10 text-blue-500"
                  : "text-base-content/70 hover:bg-blue-500/10 hover:text-blue-500"
              }`}
            >
              {icon}
              <span>{label}</span>
            </Link>
          </li>
        );
      })}
    </>
  );
};

export const Header = () => {
  const { targetNetwork } = useTargetNetwork();
  const isLocalNetwork = targetNetwork.id === hardhat.id;

  const burgerMenuRef = useRef<HTMLDetailsElement>(null);

  useOutsideClick(burgerMenuRef, () => {
    burgerMenuRef.current?.removeAttribute("open");
  });

  return (
    <header className="sticky top-0 z-30 bg-base-100 border-b border-base-300 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between min-h-20 px-3 sm:px-6 gap-2">
        <div className="flex items-center gap-3 lg:gap-8">
          <details className="dropdown lg:hidden" ref={burgerMenuRef}>
            <summary className="btn btn-ghost btn-square">
              <Bars3Icon className="h-6 w-6" />
            </summary>

            <ul
              className="dropdown-content mt-3 p-2 shadow-lg bg-base-100 rounded-xl border border-base-300 w-64"
              onClick={() => {
                burgerMenuRef.current?.removeAttribute("open");
              }}
            >
              <HeaderMenuLinks />
            </ul>
          </details>

          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
              <ChartBarSquareIcon className="h-7 w-7" />
            </div>

            <div className="hidden sm:flex flex-col">
              <span className="text-xl font-bold leading-tight">
                Block<span className="text-blue-500">Vote</span>
              </span>

              <span className="text-xs opacity-60">Blockchain Voting</span>
            </div>
          </Link>

          <nav className="hidden lg:block">
            <ul className="flex items-center gap-1 list-none m-0 p-0">
              <HeaderMenuLinks />
            </ul>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <RainbowKitCustomConnectButton />
          {isLocalNetwork && <FaucetButton />}
        </div>
      </div>
    </header>
  );
};
