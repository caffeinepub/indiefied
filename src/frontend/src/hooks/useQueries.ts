import { useQuery } from "@tanstack/react-query";
import type {
  AudienceVote,
  Contestant,
  JudgeScore,
  Round,
  UserProfile,
  UserRole,
} from "../backend";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function useGetAllContestants() {
  const { actor, isFetching } = useActor();
  return useQuery<Contestant[]>({
    queryKey: ["contestants"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllContestants();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetActiveContestants() {
  const { actor, isFetching } = useActor();
  return useQuery<Contestant[]>({
    queryKey: ["contestants", "active"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllActiveContestants();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllRounds() {
  const { actor, isFetching } = useActor();
  return useQuery<Round[]>({
    queryKey: ["rounds"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRounds();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetActiveRounds() {
  const { actor, isFetching } = useActor();
  return useQuery<Round[]>({
    queryKey: ["rounds", "active"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllActiveRounds();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetVotesForRound(roundId: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery<AudienceVote[]>({
    queryKey: ["votes", roundId],
    queryFn: async () => {
      if (!actor || !roundId) return [];
      return actor.getVotesForRound(roundId);
    },
    enabled: !!actor && !isFetching && !!roundId,
    refetchInterval: 3000,
  });
}

export function useGetJudgeScoresForRound(roundId: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery<JudgeScore[]>({
    queryKey: ["judgeScores", roundId],
    queryFn: async () => {
      if (!actor || !roundId) return [];
      return actor.getJudgeScoresForRound(roundId);
    },
    enabled: !!actor && !isFetching && !!roundId,
    refetchInterval: 3000,
  });
}

export function useGetCallerUserRole() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery<UserRole>({
    queryKey: ["userRole", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching && !!identity,
    retry: false,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery<boolean>({
    queryKey: ["isAdmin", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching && !!identity,
    retry: false,
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}
