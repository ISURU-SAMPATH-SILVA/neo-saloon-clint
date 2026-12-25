import { z } from "zod";

const UserUpdateByAdminRequestSchema = z.object({
  id: z.never().optional(),
  email: z.email("Invalid email address").max(50).optional(),
  firstName: z.string().trim().min(1).max(20).optional(),
  lastName: z.string().trim().min(1).max(20).optional(),
  password: z.never().optional(),
  phoneNumber: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val === "" ? undefined : val)),
  profileImage: z.string().optional(),
  role: z.string().trim().min(1).max(30).optional(),
  status: z.enum(["ACTIVE", "BANNED", "SUSPENDED"]).optional(),
  privileges: z.array(z.string()).optional(),
});

export type UserUpdateByAdminRequest = z.infer<
  typeof UserUpdateByAdminRequestSchema
>;
export { UserUpdateByAdminRequestSchema };