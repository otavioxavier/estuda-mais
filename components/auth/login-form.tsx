"use client"

import { useForm } from "react-hook-form";
import { z } from "zod"
import { Form, FormControl, FormField, FormItem, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Eye, EyeClosed } from "lucide-react";
import type { formSchemaLogin } from "@/types/schemas";
import { login } from "@/app/actions";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchemaLogin>>({
    defaultValues: {
      email: "",
      password: ""
    }
  });

  const onSubmit = async (values: z.infer<typeof formSchemaLogin>) => {
    try {
      await login(values);
      router.replace('/user-app');
    } catch (error) {
      toast({
        title: "Não foi possível entrar",
        variant: "destructive",
        description: `${error}`
      });
    }
  }

  return (
    <div>
      <h1 className="font-reading text-3xl">Bem-vindo de volta</h1>
      <p className="mt-1 text-sm text-muted-foreground">Entre para abrir a mesa de estudo.</p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-3">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input required type="email" placeholder="E-mail" {...field} className="h-12 bg-card" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="flex h-12 items-center rounded-md border border-input bg-card">
                    <Input type={showPassword ? "text" : "password"} placeholder="Senha" {...field} className="h-12 border-0 bg-transparent shadow-none focus-visible:ring-0" />
                    <Button type="button" onClick={() => setShowPassword(!showPassword)} variant="ghost">
                      {showPassword ? <Eye size={16} /> : <EyeClosed size={16} />}
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="h-12 w-full text-base">Entrar</Button>
        </form>
      </Form>
    </div>
  )
}
