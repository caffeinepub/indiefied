import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Nat32 "mo:core/Nat32";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

actor {
  type Contestant = {
    id : Text;
    name : Text;
    bio : Text;
    photo : Storage.ExternalBlob;
    isActive : Bool;
  };

  type Round = {
    id : Text;
    name : Text;
    isActive : Bool;
    votingOpen : Bool;
    endTimeMs : ?Int;
    judgeWeightPct : Nat32;
    audienceWeightPct : Nat32;
  };

  type VoteType = {
    #wow;
    #gharJao;
  };

  type AudienceVote = {
    id : Text;
    roundId : Text;
    contestantId : Text;
    voterToken : Text;
    voteType : VoteType;
    timestamp : Int;
  };

  type JudgeScore = {
    id : Text;
    roundId : Text;
    contestantId : Text;
    judgeId : Text;
    talent : Nat32;
    confidence : Nat32;
    creativity : Nat32;
    timestamp : Int;
  };

  public type UserProfile = {
    name : Text;
    role : Text; // "admin", "judge", or "audience"
  };

  var nextId = 1;

  let contestants = Map.empty<Text, Contestant>();
  let rounds = Map.empty<Text, Round>();
  let audienceVotes = Map.empty<Text, AudienceVote>();
  let judgeScores = Map.empty<Text, JudgeScore>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Include prefabricated storage mixins
  include MixinStorage();

  // User profile management functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Generate unique ID as text
  func generateUniqueId() : Text {
    let id = nextId;
    nextId += 1;
    id.toText();
  };

  // Admin-only: Create contestant
  public shared ({ caller }) func createContestant(name : Text, bio : Text, photo : Storage.ExternalBlob) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create contestants");
    };
    let id = generateUniqueId();
    let contestant : Contestant = {
      id;
      name;
      bio;
      photo;
      isActive = true;
    };
    contestants.add(id, contestant);
    id;
  };

  // Admin-only: Create round
  public shared ({ caller }) func createRound(name : Text, judgeWeightPct : Nat32, audienceWeightPct : Nat32) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create rounds");
    };
    let id = generateUniqueId();
    let newRound : Round = {
      id;
      name;
      isActive = true;
      votingOpen = false;
      endTimeMs = null;
      judgeWeightPct;
      audienceWeightPct;
    };
    rounds.add(id, newRound);
    id;
  };

  // Admin-only: Toggle voting for round
  public shared ({ caller }) func toggleVoting(roundId : Text, votingOpen : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can toggle voting");
    };
    switch (rounds.get(roundId)) {
      case (null) { Runtime.trap("Round not found") };
      case (?foundRound) {
        let updatedRound = {
          foundRound with
          votingOpen;
        };
        rounds.add(roundId, updatedRound);
      };
    };
  };

  // Audience: Cast or update vote (public, no authentication required)
  public shared ({ caller }) func castVote(roundId : Text, contestantId : Text, voterToken : Text, voteType : VoteType) : async Text {
    switch (rounds.get(roundId)) {
      case (null) { Runtime.trap("Round not found") };
      case (?foundRound) {
        if (not foundRound.votingOpen) { Runtime.trap("Voting is not open for this round") };
        let voteId = roundId # "_" # voterToken;
        let vote : AudienceVote = {
          id = voteId;
          roundId;
          contestantId;
          voterToken;
          voteType;
          timestamp = Time.now();
        };
        audienceVotes.add(voteId, vote);
        voteId;
      };
    };
  };

  // Judge: Submit or update score (authenticated users only - judges are users)
  public shared ({ caller }) func submitJudgeScore(roundId : Text, contestantId : Text, judgeId : Text, talent : Nat32, confidence : Nat32, creativity : Nat32) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated judges can submit scores");
    };
    switch (rounds.get(roundId)) {
      case (null) { Runtime.trap("Round not found") };
      case (?foundRound) {
        if (not foundRound.votingOpen) { Runtime.trap("Scoring is not open for this round") };
        let scoreId = roundId # "_" # contestantId # "_" # judgeId;
        let score : JudgeScore = {
          id = scoreId;
          roundId;
          contestantId;
          judgeId;
          talent;
          confidence;
          creativity;
          timestamp = Time.now();
        };
        judgeScores.add(scoreId, score);
        scoreId;
      };
    };
  };

  // Public: Get all contestants
  public query ({ caller }) func getAllContestants() : async [Contestant] {
    contestants.values().toArray();
  };

  // Public: Get all rounds
  public query ({ caller }) func getAllRounds() : async [Round] {
    rounds.values().toArray();
  };

  // Admin: Update contestant
  public shared ({ caller }) func updateContestant(id : Text, name : Text, bio : Text, photo : Storage.ExternalBlob, isActive : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update contestants");
    };
    switch (contestants.get(id)) {
      case (null) { Runtime.trap("Contestant not found") };
      case (?foundContestant) {
        let updatedContestant = {
          id = foundContestant.id;
          name;
          bio;
          photo;
          isActive;
        };
        contestants.add(id, updatedContestant);
      };
    };
  };

  // Admin: Update round
  public shared ({ caller }) func updateRound(id : Text, name : Text, isActive : Bool, votingOpen : Bool, judgeWeightPct : Nat32, audienceWeightPct : Nat32) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update rounds");
    };
    switch (rounds.get(id)) {
      case (null) { Runtime.trap("Round not found") };
      case (?foundRound) {
        let updatedRound = {
          id = foundRound.id;
          name;
          isActive;
          votingOpen;
          endTimeMs = foundRound.endTimeMs;
          judgeWeightPct;
          audienceWeightPct;
        };
        rounds.add(id, updatedRound);
      };
    };
  };

  // Admin: Delete contestant
  public shared ({ caller }) func deleteContestant(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete contestants");
    };
    if (not contestants.containsKey(id)) { Runtime.trap("Contestant not found") };
    contestants.remove(id);
  };

  // Admin: Delete round
  public shared ({ caller }) func deleteRound(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete rounds");
    };
    if (not rounds.containsKey(id)) { Runtime.trap("Round not found") };
    rounds.remove(id);
  };

  // Admin: Set round end time
  public shared ({ caller }) func setRoundEndTime(roundId : Text, endTimeMs : Int) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set round end time");
    };
    switch (rounds.get(roundId)) {
      case (null) { Runtime.trap("Round not found") };
      case (?foundRound) {
        let updatedRound = {
          foundRound with
          endTimeMs = ?endTimeMs;
        };
        rounds.add(roundId, updatedRound);
      };
    };
  };

  // Public: Get round by ID
  public query ({ caller }) func getRound(roundId : Text) : async Round {
    switch (rounds.get(roundId)) {
      case (null) { Runtime.trap("Round not found") };
      case (?foundRound) { foundRound };
    };
  };

  // Public: Get contestant by ID
  public query ({ caller }) func getContestant(contestantId : Text) : async Contestant {
    switch (contestants.get(contestantId)) {
      case (null) { Runtime.trap("Contestant not found") };
      case (?foundContestant) { foundContestant };
    };
  };

  // Public: Get votes for a round
  public query ({ caller }) func getVotesForRound(roundId : Text) : async [AudienceVote] {
    audienceVotes.values().toArray().filter(func(vote) { vote.roundId == roundId });
  };

  // Public: Get judge scores for a round
  public query ({ caller }) func getJudgeScoresForRound(roundId : Text) : async [JudgeScore] {
    judgeScores.values().toArray().filter(func(score) { score.roundId == roundId });
  };

  // Public: Get votes for a contestant
  public query ({ caller }) func getVotesForContestant(contestantId : Text) : async [AudienceVote] {
    audienceVotes.values().toArray().filter(func(vote) { vote.contestantId == contestantId });
  };

  // Public: Get judge scores for a contestant
  public query ({ caller }) func getJudgeScoresForContestant(contestantId : Text) : async [JudgeScore] {
    judgeScores.values().toArray().filter(func(score) { score.contestantId == contestantId });
  };

  // Admin: Reset round end time
  public shared ({ caller }) func resetRoundEndTime(roundId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can reset round end time");
    };
    switch (rounds.get(roundId)) {
      case (null) { Runtime.trap("Round not found") };
      case (?foundRound) {
        let updatedRound = {
          foundRound with
          endTimeMs = null;
        };
        rounds.add(roundId, updatedRound);
      };
    };
  };

  // Admin: Deactivate contestant
  public shared ({ caller }) func deactivateContestant(contestantId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can deactivate contestants");
    };
    switch (contestants.get(contestantId)) {
      case (null) { Runtime.trap("Contestant not found") };
      case (?foundContestant) {
        let updatedContestant = {
          foundContestant with
          isActive = false;
        };
        contestants.add(contestantId, updatedContestant);
      };
    };
  };

  // Admin: Reactivate contestant
  public shared ({ caller }) func reactivateContestant(contestantId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can reactivate contestants");
    };
    switch (contestants.get(contestantId)) {
      case (null) { Runtime.trap("Contestant not found") };
      case (?foundContestant) {
        let updatedContestant = {
          foundContestant with
          isActive = true;
        };
        contestants.add(contestantId, updatedContestant);
      };
    };
  };

  // Public: Get all active contestants
  public query ({ caller }) func getAllActiveContestants() : async [Contestant] {
    contestants.values().toArray().filter(func(c) { c.isActive });
  };

  // Public: Get all active rounds
  public query ({ caller }) func getAllActiveRounds() : async [Round] {
    rounds.values().toArray().filter(func(r) { r.isActive });
  };
};
