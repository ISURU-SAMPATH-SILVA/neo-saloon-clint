import { z } from "zod";
const UserSelfUpdateRequestSchem = z.object({
  id: z.never().optional(),
  email: z.email("Invalid email address").optional(),
  firstName: z.string().trim().min(1).max(20).optional(),
  lastName: z.string().trim().min(1).max(20).optional(),
  password: z.never().optional(),
  phoneNumber: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val === "" ? undefined : val)),
  role: z.never().optional(),
  status: z.never().optional(),
  privileges: z.never().optional(),
  profileImage: z.string().optional(),
});
export type UserSelfUpdateRequest = z.infer<typeof UserSelfUpdateRequestSchem>;
export { UserSelfUpdateRequestSchem };
