import { z } from "zod";
const userRegistaionRequestSchema = z.object({
  id: z.never().optional(),
  email: z.email("Invalid email address").max(50),
  firstName: z.string().max(20),
  lastName: z.string().max(20),
  password: z.string().min(3).max(25),
  phoneNumber: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val === "" ? undefined : val)),
  privileges: z.never().optional(),
  role: z.never().optional(),
});
export type userRegistaionRequest = z.infer<typeof userRegistaionRequestSchema>;
export { userRegistaionRequestSchema };
