import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface AudienceVote {
    id: string;
    voteType: VoteType;
    contestantId: string;
    roundId: string;
    timestamp: bigint;
    voterToken: string;
}
export interface Round {
    id: string;
    name: string;
    endTimeMs?: bigint;
    isActive: boolean;
    judgeWeightPct: number;
    votingOpen: boolean;
    audienceWeightPct: number;
}
export interface JudgeScore {
    id: string;
    contestantId: string;
    talent: number;
    roundId: string;
    timestamp: bigint;
    creativity: number;
    confidence: number;
    judgeId: string;
}
export interface Contestant {
    id: string;
    bio: string;
    name: string;
    isActive: boolean;
    photo: ExternalBlob;
}
export interface UserProfile {
    name: string;
    role: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum VoteType {
    wow = "wow",
    gharJao = "gharJao"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    castVote(roundId: string, contestantId: string, voterToken: string, voteType: VoteType): Promise<string>;
    createContestant(name: string, bio: string, photo: ExternalBlob): Promise<string>;
    createRound(name: string, judgeWeightPct: number, audienceWeightPct: number): Promise<string>;
    deactivateContestant(contestantId: string): Promise<void>;
    deleteContestant(id: string): Promise<void>;
    deleteRound(id: string): Promise<void>;
    getAllActiveContestants(): Promise<Array<Contestant>>;
    getAllActiveRounds(): Promise<Array<Round>>;
    getAllContestants(): Promise<Array<Contestant>>;
    getAllRounds(): Promise<Array<Round>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getContestant(contestantId: string): Promise<Contestant>;
    getJudgeScoresForContestant(contestantId: string): Promise<Array<JudgeScore>>;
    getJudgeScoresForRound(roundId: string): Promise<Array<JudgeScore>>;
    getRound(roundId: string): Promise<Round>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getVotesForContestant(contestantId: string): Promise<Array<AudienceVote>>;
    getVotesForRound(roundId: string): Promise<Array<AudienceVote>>;
    isCallerAdmin(): Promise<boolean>;
    reactivateContestant(contestantId: string): Promise<void>;
    resetRoundEndTime(roundId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setRoundEndTime(roundId: string, endTimeMs: bigint): Promise<void>;
    submitJudgeScore(roundId: string, contestantId: string, judgeId: string, talent: number, confidence: number, creativity: number): Promise<string>;
    toggleVoting(roundId: string, votingOpen: boolean): Promise<void>;
    updateContestant(id: string, name: string, bio: string, photo: ExternalBlob, isActive: boolean): Promise<void>;
    updateRound(id: string, name: string, isActive: boolean, votingOpen: boolean, judgeWeightPct: number, audienceWeightPct: number): Promise<void>;
}
