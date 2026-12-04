'use server';

import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function createParticipant(prevState: any, formData: FormData) {
  const schema = z.object({
    participantNumber: z.string(),
    participantGroup: z.string(),
    reactionTime: z.string(),
  });

  console.log(formData);

  const data = schema.parse({
    participantNumber: formData.get("participantNumber"),
    participantGroup: formData.get("participantGroup"),
    reactionTime: formData.get("reactionTime"),
  });

  console.log(data);

  return { message: `แก้ไขสำเร็จ`, status: 200 } 
}
