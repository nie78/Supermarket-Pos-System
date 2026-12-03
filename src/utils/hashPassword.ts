import bcrypt from "bcrypt";
const saltRounds = 10;

 export async function hash(myPlaintextPassword:string){
try{
  const passwordHash= await bcrypt.hash(myPlaintextPassword, saltRounds);
  return passwordHash;
}
catch(error){
    throw error;
}
}