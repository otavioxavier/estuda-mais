import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SignupForm from "@/components/auth/signup-form";
import LoginForm from "@/components/auth/login-form";
import Logo from "@/components/commom/logo";
import Image from "next/image";

export default async function Home() {
  return (
    <div className="min-h-screen p-4 md:p-6">
      <div className="relative min-h-[calc(100vh-2rem)] overflow-hidden rounded-[2rem] bg-main md:min-h-[calc(100vh-3rem)]">
        <div className="absolute left-6 top-6 z-20 md:left-10 md:top-10">
          <Logo theme="light" />
        </div>
        <div className="relative z-10 grid min-h-[calc(100vh-2rem)] items-center gap-10 px-6 py-24 md:min-h-[calc(100vh-3rem)] md:grid-cols-2 md:px-12">
          <div className="max-w-xl">
            <p className="font-reading text-4xl leading-tight text-white md:text-6xl">
              &quot;O sucesso é a soma de pequenos esforços repetidos <span className="italic">dia após dia</span>.&quot;
            </p>
            <p className="mt-6 font-reading text-2xl text-white/80">— Robert Collier</p>
          </div>
          <div className="relative z-20 mx-auto w-full max-w-md">
            <div className="rounded-[1.6rem] bg-paper px-6 py-8 shadow-[0_30px_80px_-24px_rgba(8,20,40,0.45)] md:px-8">
              <Tabs defaultValue="entrar">
                <TabsList className="h-11 w-full rounded-full bg-secondary p-1">
                  <TabsTrigger className="w-full rounded-full data-[state=active]:bg-main data-[state=active]:text-white" value="entrar">
                    Entrar
                  </TabsTrigger>
                  <TabsTrigger className="w-full rounded-full data-[state=active]:bg-main data-[state=active]:text-white" value="cadastrar">
                    Cadastrar
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="entrar" className="mt-6">
                  <LoginForm />
                </TabsContent>
                <TabsContent value="cadastrar" className="mt-6">
                  <SignupForm />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
        <Image
          src="/robert-collier.png"
          alt="Robert Collier"
          width={761}
          height={854}
          className="pointer-events-none absolute bottom-0 right-0 z-0 hidden h-[72%] w-auto max-w-[46%] object-contain object-right-bottom select-none md:block"
        />
      </div>
    </div>
  );
}
