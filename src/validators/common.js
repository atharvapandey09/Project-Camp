import {z} from "zod"

export const objectID= z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ID");