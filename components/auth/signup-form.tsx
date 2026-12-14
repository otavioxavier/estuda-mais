"use client"

import { useForm } from "react-hook-form";
import { z } from "zod"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Checkbox } from "../ui/checkbox";
import { Button } from "../ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Eye, EyeClosed } from "lucide-react";
import { formSchemaSignup } from "@/types/schemas";
import { signup } from "@/app/actions";
import { useRouter } from "next/navigation";

export default function CadastrarForm() {
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchemaSignup>>({
    resolver: zodResolver(formSchemaSignup),
    defaultValues: {
      email: "",
      password: "",
      nome: "",
      termo: false
    }
  });

  const onSubmit = async (values: z.infer<typeof formSchemaSignup>) => {
    try {
      await signup(values);
      form.reset();
      router.replace('/user-app');
    } catch (error) {
      toast({
        title: "Não foi possível criar a conta",
        variant: "destructive",
        description: `${error}`
      })
    }
  }

  return (
    <div>
      <h1 className="font-reading text-3xl">Primeira página</h1>
      <p className="mt-1 text-sm text-muted-foreground">Crie a conta e comece pela mesa.</p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-3">
          <FormField
            control={form.control}
            name="nome"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="Nome" {...field} className="h-12 bg-card" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input type="email" placeholder="E-mail" {...field} className="h-12 bg-card" />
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
          <FormField
            control={form.control}
            name="termo"
            render={({ field }) => (
              <FormItem className="flex items-start gap-3 rounded-xl bg-secondary/60 p-4">
                <FormControl>
                  <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Eu aceito os termos de uso.</FormLabel>
                  <FormDescription>
                    A conta fica neste app, no seu banco.
                  </FormDescription>
                  <FormMessage />
                </div>
              </FormItem>
            )}
          />
          <Button type="submit" className="h-12 w-full text-base">Criar conta</Button>
        </form>
      </Form>
    </div>
  )
}
