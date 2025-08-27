"use client";

import { useState, useMemo, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import { getSummary } from "../lib/actions";
import { Globe, Youtube, FileText, Loader2, Paperclip } from "lucide-react";
import { toast } from "sonner";

const FormSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL." }),
});

const getUrlType = (url: string) => {
  try {
    const urlObject = new URL(url);
    if (
      urlObject.hostname.includes("youtube.com") ||
      urlObject.hostname.includes("youtu.be")
    ) {
      return "youtube";
    }
    if (urlObject.pathname.endsWith(".pdf")) {
      return "pdf";
    }
    return "web";
  } catch (error) {
    return "unknown";
  }
};

export default function Home() {
  const [summary, setSummary] = useState("");
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      url: "",
    },
  });

  const urlValue = form.watch("url");
  const urlType = useMemo(() => getUrlType(urlValue), [urlValue]);

  function onSubmit(data: z.infer<typeof FormSchema>) {
    setSummary("");
    startTransition(async () => {
      const result = await getSummary(data.url);
      if (result.error) {
        toast("Error", {
          description: result.error,
        });
      } else {
        setSummary(result.summary || "");
      }
    });
  }

  const Icon = useMemo(() => {
    switch (urlType) {
      case "youtube":
        return Youtube;
      case "pdf":
        return FileText;
      case "web":
        return Globe;
      default:
        return Globe;
    }
  }, [urlType]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen  p-4 sm:p-6 lg:p-8 bg-[#F0F4F8]">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-bold font-headline tracking-tight text-[#334E68]">
            Content Summarizer
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            Paste any URL to get a quick, AI-powered summary.
          </p>
        </header>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                      <Icon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <FormControl>
                      <Input
                        placeholder="https://example.com"
                        {...field}
                        className="pl-10 text-base py-6 rounded-full shadow-sm"
                      />
                    </FormControl>
                  </div>
                  <FormMessage className="pl-4" />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              disabled={isPending}
              className="w-full py-6 rounded-full font-bold text-base shadow-lg bg-[#48BB78] hover:bg-[#48BB78] hover:opacity-85 transition-transform transform hover:scale-105"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Summarizing...
                </>
              ) : (
                "Summarize"
              )}
            </Button>
          </form>
        </Form>

        <div className="mt-10">
          {isPending ? (
            <Card className="w-full">
              <CardHeader>
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-5 w-1/3" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-4/5" />
              </CardContent>
            </Card>
          ) : summary ? (
            <Card className="w-full animate-in fade-in-50">
              <CardHeader>
                <CardTitle className="text-2xl">Your Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">
                  {summary}
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="w-full border-dashed">
              <CardHeader>
                <CardTitle>Your Summary Will Appear Here</CardTitle>
                <CardDescription>
                  Paste a URL from a website, YouTube, or a PDF to get started.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-center items-center h-48 bg-muted/30 rounded-lg">
                  <Paperclip className="w-12 h-12 text-muted-foreground/50" />
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
