import { z } from "zod";

/** The MEAL answers are typed by the screens that read them (`features/meal/domain/types.ts`); here only "an object" is checked. */
export const mealAnswer = <T>() => z.custom<T>((v) => typeof v === "object" && v !== null);
export const mealAnyAnswer = z.custom<unknown>(() => true);
