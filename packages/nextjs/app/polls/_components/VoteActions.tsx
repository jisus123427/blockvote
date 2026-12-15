"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  HandThumbDownIcon,
  HandThumbUpIcon,
} from "@heroicons/react/24/outline";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

type VoteActionsProps = {
  pollId: bigint;
  onVoteSuccess: () => void;
};

export const VoteActions = ({ pollId, onVoteSuccess }: VoteActionsProps) => {
  const { address, isConnected } = useAccount();

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const [error, setError] = useState("");
  const [txHash, setTxHash] = useState("");

  const {
    data: alreadyVoted,
    refetch: refetchHasVoted,
    isLoading,
  } = useScaffoldReadContract({
    contractName: "BlockVote",
    functionName: "hasVoted",
    args: [pollId, address],
  });

  const { writeContractAsync } = useScaffoldWriteContract({
    contractName: "BlockVote",
  });

  const handleVote = async (support: boolean) => {
    setError("");
    setTxHash("");

    if (!isConnected || !address) {
      setError("Подключите кошелёк.");
      setStatus("error");
      return;
    }

    if (alreadyVoted) {
      setError("Вы уже участвовали в этом голосовании.");
      setStatus("error");
      return;
    }

    try {
      setStatus("loading");

      const hash = await writeContractAsync({
        functionName: "vote",
        args: [pollId, support],
      });

      if (!hash) {
        throw new Error("Транзакция не выполнена.");
      }

      setTxHash(hash);
      setStatus("success");

      await refetchHasVoted();
      onVoteSuccess();
    } catch (err) {
      console.error(err);

      setError("Не удалось проголосовать. Проверьте баланс кошелька и подтверждение транзакции.");

      setStatus("error");
    }
  };

  const disabled = !isConnected || alreadyVoted !== false || isLoading || status === "loading";

  return (
    <div className="mt-5 border-t border-base-300 pt-5">
      {!isConnected ? (
        <div className="rounded-xl bg-blue-500/10 p-4 text-center text-sm">
          Подключите кошелёк, чтобы проголосовать.
        </div>
      ) : alreadyVoted ? (
        <div className="flex items-center justify-center gap-2 rounded-xl bg-green-500/10 p-4 text-sm font-semibold text-green-600">
          <CheckCircleIcon className="h-6 w-6" />
          Вы уже проголосовали
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            className="btn border-none bg-green-600 text-white hover:bg-green-700"
            disabled={disabled}
            onClick={() => handleVote(true)}
          >
            <HandThumbUpIcon className="h-5 w-5" />
            За
          </button>

          <button
            type="button"
            className="btn border-none bg-red-600 text-white hover:bg-red-700"
            disabled={disabled}
            onClick={() => handleVote(false)}
          >
            <HandThumbDownIcon className="h-5 w-5" />
            Против
          </button>
        </div>
      )}

      {status === "loading" && (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm">
          <span className="loading loading-spinner loading-sm" />
          Выполнение транзакции...
        </div>
      )}

      {status === "success" && (
        <div className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 p-4">
          <div className="flex items-center gap-2 font-semibold text-green-600">
            <CheckCircleIcon className="h-5 w-5" />
            Голос успешно учтён!
          </div>

          <p className="mt-3 text-sm">Хеш транзакции:</p>

          <p className="break-all font-mono text-xs">{txHash}</p>
        </div>
      )}

      {status === "error" && (
        <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
          <div className="flex items-center gap-2 font-semibold text-red-500">
            <ExclamationCircleIcon className="h-5 w-5" />
            Ошибка голосования
          </div>

          <p className="mt-2 text-sm">{error}</p>
        </div>
      )}
    </div>
  );
};
