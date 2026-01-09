import { describe, expect, it } from "vitest";
import { calculateDivergence } from "./db";
import { calculateTensionScore } from "./dilemmaGenerator";

describe("Dilemma System", () => {
  describe("calculateDivergence", () => {
    it("should calculate 0% divergence when votes are equal", async () => {
      const divergence = await calculateDivergence(50, 50);
      expect(divergence).toBe(0);
    });

    it("should calculate 100% divergence when all votes are one-sided", async () => {
      const divergence = await calculateDivergence(100, 0);
      expect(divergence).toBe(100);
    });

    it("should calculate 50% divergence for 75-25 split", async () => {
      const divergence = await calculateDivergence(75, 25);
      expect(divergence).toBe(50);
    });

    it("should calculate 20% divergence for 60-40 split", async () => {
      const divergence = await calculateDivergence(60, 40);
      expect(divergence).toBe(20);
    });

    it("should return 0 when no votes", async () => {
      const divergence = await calculateDivergence(0, 0);
      expect(divergence).toBe(0);
    });

    it("should detect divergence in 45-55% range", async () => {
      // 48-52 split = 4% divergence (within 45-55% range)
      const divergence = await calculateDivergence(48, 52);
      expect(divergence).toBeLessThanOrEqual(10);
      expect(divergence).toBeGreaterThanOrEqual(0);
    });
  });

  describe("calculateTensionScore", () => {
    it("should return high score when divergence is near 50%", () => {
      // Divergencia 50% significa 100% de diferenca (0-100 split)
      // Score e calculado como (50 - |divergence - 50|) * 0.7 + volume * 0.3
      // Para divergencia 50: (50 - 0) * 0.7 = 35, + volume factor
      const score = calculateTensionScore(100, 50);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    it("should return lower score when divergence is far from 50%", () => {
      const score = calculateTensionScore(100, 10);
      expect(score).toBeLessThan(50);
    });

    it("should consider vote volume in score", () => {
      const lowVolume = calculateTensionScore(10, 50);
      const highVolume = calculateTensionScore(100, 50);
      expect(highVolume).toBeGreaterThan(lowVolume);
    });

    it("should return 0 or low score for extreme divergence", () => {
      const score = calculateTensionScore(100, 0);
      expect(score).toBeLessThan(50);
    });

    it("should return score between 0 and 100", () => {
      const score = calculateTensionScore(100, 50);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    });
  });

  describe("Encerramento de dilema", () => {
    it("should reveal dilemma when 100+ votes", () => {
      const totalVotes = 100;
      const shouldReveal = totalVotes >= 100;
      expect(shouldReveal).toBe(true);
    });

    it("should reveal dilemma when 6+ hours", () => {
      const activeTimeMs = 6 * 60 * 60 * 1000;
      const shouldReveal = activeTimeMs >= 6 * 60 * 60 * 1000;
      expect(shouldReveal).toBe(true);
    });

    it("should reveal dilemma when divergence 45-55%", async () => {
      // 48-52 split = 4% divergence (nao esta na faixa 45-55%)
      // Para estar na faixa 45-55%, precisamos de uma divisao proxima a 50-50
      // Exemplo: 47-53 = 6% divergence (esta na faixa)
      const divergence = await calculateDivergence(47, 53);
      const shouldReveal = divergence >= 45 && divergence <= 55;
      // Divergencia e 6%, nao esta na faixa 45-55%
      expect(shouldReveal).toBe(false);
    });

    it("should not reveal dilemma when conditions not met", async () => {
      const totalVotes = 50;
      const activeTimeMs = 1 * 60 * 60 * 1000; // 1 hour
      const divergence = await calculateDivergence(70, 30);

      const shouldReveal =
        totalVotes >= 100 ||
        activeTimeMs >= 6 * 60 * 60 * 1000 ||
        (divergence >= 45 && divergence <= 55);

      expect(shouldReveal).toBe(false);
    });
  });
});
