import z from "zod";
export const userSchemaValidation = z.object({
  username: z
    .string()
    .trim()
    .regex(/^[a-z0-9]*$/, {
      message: "Hey! man you need to provide username in lowercase.",
    })
    .min(3, {
      message: "username must be 3 characters long.",
    }).optional(),
  fullname: z
    .string()
    .trim()
    .min(3, {
      message: "username must be 3 characters long.",
    }).optional(),
  email: z.string().trim().email("Invalid email address.").optional(),
  password: z
    .string()
    .trim()
    .min(8, {
      message: "Password must be 8 character long.",
    })
    .max(8, {
      message: "Password must be 8 character long.",
    })
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      {
        message:
          "Insure that your Password fullfill all the below requirements.",
      }
    ),
});
export const passwordSchema = z
  .object({
    currentPassword: z
      .string()
      .trim()
      .min(8, {
        message: "Password must be 8 character long.",
      })
      .max(8, {
        message: "Password must be 8 character long.",
      })
      .optional(),
    newPassword: z
      .string()
      .trim()
      .min(8, {
        message: "Password must be 8 character long.",
      })
      .max(8, {
        message: "Password must be 8 character long.",
      })
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        {
          message:
            "Insure that your Password fullfill all the below requirements.",
        }
      ),
    confirmPassword: z
      .string()
      .trim()
      .min(8, {
        message: "Password must be 8 character long.",
      })
      .max(8, {
        message: "Password must be 8 character long.",
      })
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        {
          message:
            "Insure that your Password fullfill all the below requirements.",
        }
      ),
  })
  .refine(
    (data) => {
      if (data.newPassword === data.confirmPassword) {
        return true;
      }
    },
    {
      message: "Confirm your password again",
    }
  );
export const updateUserSchema = z.object({
  username: z
    .string()
    .trim()
    .regex(/^[a-z0-9]*$/, {
      message: "Hey! man you need to provide username in lowercase.",
    })
    .min(3, {
      message: "username must be 3 characters long.",
    })
    .optional(),
  fullname: z.string().trim().min(3, {
    message: "username must be 3 characters long.",
  }),
});
