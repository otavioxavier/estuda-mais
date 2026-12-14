'use server'

import { generateSummarySchema } from '@/types/schemas';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { createSession } from '@/lib/sessions';
import type { formSchemaLogin, formSchemaSignup } from "@/types/schemas";
import { z } from 'zod';

async function requireUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    throw new Error('Usuário não autenticado.')
  }
  return session.user.id
}

export const startSession = async (_: unknown, data: FormData): Promise<string | null> => {
  const result = generateSummarySchema.safeParse(Object.fromEntries(data));
  if (!result.success) {
    return result.error.flatten().fieldErrors.assunto?.[0] ?? 'Escreva um assunto.';
  }

  const userId = await requireUserId();
  const sessionId = await createSession(userId, result.data.assunto);
  redirect(`/user-app/sessao/${sessionId}`);
}

export const login = async (formData: z.infer<typeof formSchemaLogin>) => {
  try {
    await auth.api.signInEmail({
      body: {
        email: formData.email,
        password: formData.password,
      },
      headers: await headers(),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'falha ao entrar'
    throw new Error(message)
  }

  revalidatePath('/', "page");
}

export const signup = async (formData: z.infer<typeof formSchemaSignup>) => {
  try {
    await auth.api.signUpEmail({
      body: {
        name: formData.nome,
        email: formData.email,
        password: formData.password,
        termo: formData.termo,
      },
      headers: await headers(),
    })
  } catch (error) {
    const message = error instanceof Error && error.message.trim()
      ? error.message
      : 'Não foi possível criar a conta. O banco de dados local não respondeu.'
    throw new Error(message)
  }

  revalidatePath('/', "page");
}
