import z from "zod";


export const LoginValidationSchema= z.object({
   email:z.string().trim().toLowerCase().pipe(z.email()),
   password:z.string().min(1, "Password is required")
})

export const UserValidationSchema= z.object({
    userId: z.uuid()
})




export const createUserSchema = z
  .object({
    name: z.string().trim().min(1),
    email: z.string().trim().toLowerCase().pipe(z.email()),
    username: z.string().trim().min(3),
    password: z.string().min(8, "Password must be at least 8 characters").max(64),
    role: z.enum(["ADMIN", "WORKER"]).optional(),
  })
  .superRefine((data, ctx) => {
    const pw = data.password.toLowerCase();

    if (pw.includes(data.username.toLowerCase())) {
      ctx.addIssue({ code: "custom", path: ["password"], message: "Password can't contain your username" });
    }
    
  } )

  export type UserQuery= z.infer<typeof createUserSchema>

  // what the repository receives: the password is already hashed by the service
  export type CreateUserData= Omit<UserQuery,"password"> & {passwordHash:string}

  // what we send back to the client: never contains the password or its hash
  export type UserSafe= {
    userId:string
    name:string
    email:string
    username:string
    role:"ADMIN" | "WORKER"
    createdAt:Date
  }
