"use client";

import { useState } from "react";
import Link from "next/link";
import type { NextPage } from "next";
import { useAccount } from "wagmi";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  InformationCircleIcon,
  PlusCircleIcon,
} from "@heroicons/react/24/outline";
import { useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

const CreatePollPage: NextPage = () => {
  const { isConnected } = useAccount();

  const [question, setQuestion] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const [error, setError] = useState("");
  const [txHash, setTxHash] = useState("");

  const { writeContractAsync } = useScaffoldWriteContract({
    contractName: "BlockVote",
  });

  const questionLength = new TextEncoder().encode(question.trim()).length;

  const handleCreate = async () => {
    setError("");
    setTxHash("");
    setStatus("idle");

    if (!isConnected) {
      setError("Подключите кошелёк.");
      setStatus("error");
      return;
    }

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion) {
      setError("Введите вопрос голосования.");
      setStatus("error");
      return;
    }

    if (questionLength > 500) {
      setError("Вопрос не должен превышать 500 байт.");
      setStatus("error");
      return;
    }

    try {
      setStatus("loading");

      const hash = await writeContractAsync({
        functionName: "createPoll",
        args: [trimmedQuestion],
      });

      if (!hash) {
        throw new Error("Транзакция не была выполнена.");
      }

      setTxHash(hash);
      setStatus("success");
      setQuestion("");
    } catch (err) {
      console.error(err);

      setError("Не удалось создать голосование. Проверьте баланс, сеть и подтверждение транзакции.");

      setStatus("error");
    }
  };

  return (
    <main className="min-h-screen bg-base-200">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <Link href="/polls" className="mb-6 inline-flex items-center gap-2 text-sm text-blue-500 hover:underline">
          <ArrowLeftIcon className="h-4 w-4" />
          Вернуться к голосованиям
        </Link>

        <h1 className="text-4xl font-bold">Создать голосование</h1>

        <p className="mb-8 mt-3 opacity-70">Задайте вопрос, на который участники смогут ответить «За» или «Против».</p>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-8 shadow-sm">
          <label htmlFor="question" className="mb-3 block text-lg font-semibold">
            Вопрос голосования
          </label>

          <textarea
            id="question"
            className="textarea textarea-bordered min-h-36 w-full resize-y text-base"
            placeholder="Например: Поддерживаете ли вы использование блокчейна в образовании?"
            value={question}
            disabled={status === "loading"}
            onChange={event => {
              setQuestion(event.target.value);
              setStatus("idle");
              setError("");
              setTxHash("");
            }}
          />

          <div className={`mt-2 text-right text-sm ${questionLength > 500 ? "text-red-500" : "opacity-60"}`}>
            {questionLength} / 500 байт
          </div>

          <div className="my-6 rounded-xl border border-blue-500/20 bg-blue-500/5 p-5">
            <div className="flex items-center gap-2 font-semibold text-blue-500">
              <InformationCircleIcon className="h-6 w-6" />
              Правила голосования
            </div>

            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm opacity-80">
              <li>Участники выбирают один из двух вариантов: «За» или «Против».</li>

              <li>Каждый адрес может проголосовать только один раз по данному вопросу.</li>

              <li>Результаты доступны всем пользователям.</li>

              <li>После создания вопрос нельзя изменить или удалить.</li>
            </ul>
          </div>

          {!isConnected && <div className="alert alert-warning mb-5">Подключите кошелёк для создания голосования.</div>}

          <button
            type="button"
            className="btn w-full border-none bg-blue-600 text-white hover:bg-blue-700"
            disabled={!isConnected || !question.trim() || questionLength > 500 || status === "loading"}
            onClick={handleCreate}
          >
            {status === "loading" ? (
              <>
                <span className="loading loading-spinner loading-sm" />
                Выполнение транзакции...
              </>
            ) : (
              <>
                <PlusCircleIcon className="h-5 w-5" />
                Создать голосование
              </>
            )}
          </button>

          {status === "loading" && (
            <p className="mt-4 text-center text-sm opacity-70">
              Подтвердите транзакцию в кошельке и дождитесь её выполнения.
            </p>
          )}

          {status === "success" && (
            <div className="mt-6 rounded-xl border border-green-500/30 bg-green-500/10 p-5">
              <div className="flex items-center gap-2 font-semibold text-green-600">
                <CheckCircleIcon className="h-6 w-6" />
                Голосование успешно создано!
              </div>

              <p className="mt-3 text-sm">Хеш транзакции:</p>

              <p className="mt-1 break-all font-mono text-xs">{txHash}</p>

              <Link href="/polls" className="btn mt-5 border-none bg-green-600 text-white hover:bg-green-700">
                Перейти к голосованиям
              </Link>
            </div>
          )}

          {status === "error" && (
            <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-5">
              <div className="flex items-center gap-2 font-semibold text-red-500">
                <ExclamationCircleIcon className="h-6 w-6" />
                Ошибка
              </div>

              <p className="mt-2 text-sm">{error}</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default CreatePollPage;
