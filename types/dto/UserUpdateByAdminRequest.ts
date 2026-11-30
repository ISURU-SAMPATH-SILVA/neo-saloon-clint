import { z } from "zod";
const UserUpdateByAdminRequestSchema = z.object({
  id: z.never().optional(),
  email: z.email(),
  firstName: z.string().max(20),
  lastName: z.string().max(20),
  password: z.never(),
  phoneNumber: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val === "" ? undefined : val)),
  privileges: z.never().optional(),
  role: z.never().optional(),
});
export type UserUpdateByAdminRequest = z.infer<
  typeof UserUpdateByAdminRequestSchema
>;
export { UserUpdateByAdminRequestSchema };
