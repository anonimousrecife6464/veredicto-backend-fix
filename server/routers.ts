import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { getActiveDilemma, registerVote } from "./db";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  dilemma: router({
    active: publicProcedure.query(async () => {
      const dilemma = await getActiveDilemma();
      if (!dilemma) return null;

      const total = dilemma.votesSim + dilemma.votesNao;
      return {
        id: dilemma.id,
        text: dilemma.text,
        votesSim: dilemma.votesSim,
        votesNao: dilemma.votesNao,
        total,
        percentSim: total > 0 ? Math.round((dilemma.votesSim / total) * 100) : 0,
        percentNao: total > 0 ? Math.round((dilemma.votesNao / total) * 100) : 0,
      };
    }),

    vote: publicProcedure
      .input(
        z.object({
          dilemmaId: z.number(),
          choice: z.enum(["SIM", "NAO"]),
        })
      )
      .mutation(async ({ input }) => {
        try {
          await registerVote(input.dilemmaId, input.choice);
          return { success: true };
        } catch (error) {
          console.error("Vote registration error:", error);
          throw error;
        }
      })
  }),
});

export type AppRouter = typeof appRouter;
