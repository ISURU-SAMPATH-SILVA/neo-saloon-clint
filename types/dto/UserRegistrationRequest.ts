import { z } from "zod";
const userRegistaionRequestSchema = z.object({
  id: z.never().optional(),
  email: z.email("Invalid email address").max(50),
  firstName: z.string().max(20),
  lastName: z.string().max(20),
 password: z
  .string()
  .min(3, "Password must be at least 3 characters long")
  .max(25, "Password must not exceed 25 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter (A-Z)")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter (a-z)")
  .regex(/[0-9]/, "Password must contain at least one number (0-9)")
  .regex(/[@#$!%^&*(),.?":{}|<>]/, "Password must contain at least one special character (e.g., @, #, $, !)")
  .regex(/^\S*$/, "Password cannot contain spaces"),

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
