"use client";

import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { marked } from "marked";

import { redirect } from "next/navigation";

// Schema for Onboarding Form
const onboardingSchema = z.object({
  neurodivergence: z.array(z.string()).optional(),
  focusEase: z.number().min(1).max(5),
  readingPreferences: z.array(z.string()).max(3),
  sensorySensitivities: z.array(z.string()).optional(),
  themePreference: z.string(),
  pacing: z.string(),
  multimedia: z.string(),
  learningStyle: z.string(),
  accessibilityNeeds: z.string().optional(),
  adjustFrequency: z.string(),
  fontType: z.string().optional().default("sans-serif"),
  fontSize: z.number().optional().default(16),
  lineSpacing: z.number().optional().default(1.5),
  textAlignment: z.string().optional().default("left"),
  theme: z.string().optional().default("light"),
  chunkSize: z.enum(["small", "medium", "large"]).optional().default("medium"),
  autoScrollSpeed: z.number().optional().default(1),
  ttsEnabled: z.boolean().optional().default(false),
  ttsSpeed: z.number().optional().default(1),
});

type UserProfile = z.infer<typeof onboardingSchema>;

const defaultProfile: UserProfile = {
  neurodivergence: [],
  focusEase: 3,
  readingPreferences: [],
  sensorySensitivities: [],
  themePreference: "light",
  pacing: "linear",
  multimedia: "no",
  learningStyle: "visual",
  accessibilityNeeds: "",
  adjustFrequency: "per-session",
  fontType: "sans-serif",
  fontSize: 16,
  lineSpacing: 1.5,
  textAlignment: "left",
  theme: "light",
  chunkSize: "medium",
  autoScrollSpeed: 1,
  ttsEnabled: false,
  ttsSpeed: 1,
};

// Question definitions
const questions = [
  {
    id: "neurodivergence",
    title: "Tell us about yourself",
    question: "Which neurodivergent experiences do you relate to?",
    description:
      "Select all that apply. This helps us customize your reading experience.",
    type: "checkbox",
    options: [
      "ADHD",
      "Autism",
      "Dyslexia",
      "Dyspraxia",
      "Other",
      "None of these",
    ],
  },
  {
    id: "focusEase",
    title: "Focus & Attention",
    question: "How easy is it for you to stay focused on long text?",
    description: "1 = Very difficult, 5 = Very easy",
    type: "slider",
    min: 1,
    max: 5,
    step: 1,
  },
  {
    id: "readingPreferences",
    title: "Reading Preferences",
    question: "How do you prefer to process written information?",
    description: "Choose up to 3 options that work best for you.",
    type: "checkbox",
    maxSelections: 3,
    options: [
      "Broken into short paragraphs or bullet points",
      "With visuals like images or diagrams",
      "As audio (e.g., text-to-speech)",
      "In full paragraphs for deeper immersion",
      "With summaries or key highlights first",
    ],
  },
  {
    id: "sensorySensitivities",
    title: "Sensory Preferences",
    question: "Do you have any sensory sensitivities that affect reading?",
    description: "Select any that apply to help us adjust the display.",
    type: "checkbox",
    options: [
      "Bright lights or screens",
      "Certain colors or color combinations",
      "Moving or flashing elements",
      "Cluttered layouts",
      "Small text",
      "None of these",
    ],
  },
  {
    id: "themePreference",
    title: "Visual Theme",
    question: "Which background/theme helps you read better?",
    description: "Choose the option that feels most comfortable for your eyes.",
    type: "select",
    options: [
      { value: "dark", label: "Dark mode (dark background, light text)" },
      { value: "light", label: "Light mode (light background, dark text)" },
      {
        value: "high-contrast",
        label: "High contrast (for better visibility)",
      },
      { value: "pastel", label: "Soft pastel colors" },
      { value: "no-preference", label: "No preference" },
    ],
  },
  {
    id: "pacing",
    title: "Learning Pace",
    question: "How do you prefer to move through content?",
    description: "This affects how content is presented to you.",
    type: "select",
    options: [
      { value: "linear", label: "Step by step, one section at a time" },
      { value: "overview", label: "Overview first, then details" },
      { value: "self-paced", label: "Let me control the pace completely" },
      { value: "timed", label: "Gentle time-based progression" },
    ],
  },
  {
    id: "multimedia",
    title: "Multimedia Support",
    question: "Would you like audio support while reading?",
    description:
      "Text-to-speech can help with comprehension and accessibility.",
    type: "select",
    options: [
      { value: "yes", label: "Yes, I'd like text-to-speech available" },
      { value: "no", label: "No, I prefer reading silently" },
      { value: "sometimes", label: "Sometimes, let me choose when" },
    ],
  },
  {
    id: "learningStyle",
    title: "Learning Style",
    question: "How do you learn and process information best?",
    description:
      "This helps us format content in the most effective way for you.",
    type: "select",
    options: [
      { value: "visual", label: "Visual (images, diagrams, colors)" },
      { value: "auditory", label: "Auditory (listening, sounds)" },
      { value: "kinesthetic", label: "Hands-on (interactive elements)" },
      { value: "mixed", label: "A combination of styles" },
    ],
  },
  {
    id: "accessibilityNeeds",
    title: "Accessibility Needs",
    question: "Are there any specific accessibility features you need?",
    description:
      "Optional: Let us know about any other accommodations that would help.",
    type: "textarea",
    placeholder:
      "e.g., screen reader compatibility, keyboard navigation, larger click targets...",
  },
  {
    id: "adjustFrequency",
    title: "Customization Control",
    question: "How often would you like to adjust these settings?",
    description:
      "We can save your preferences or let you change them regularly.",
    type: "select",
    options: [
      { value: "rarely", label: "Rarely - save my preferences" },
      { value: "per-session", label: "Each time I use the app" },
      { value: "per-content", label: "For each piece of content" },
      { value: "real-time", label: "Let me adjust anytime while reading" },
    ],
  },
];

export default function ImprovedOnboarding() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<Partial<UserProfile>>({});
  const [isComplete, setIsComplete] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(onboardingSchema),
    defaultValues: defaultProfile,
  });

  const currentQuestionData = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  // Handle navigation
  const goToNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      setIsComplete(true);
    }
  };

  const goToPrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  // Handle response updates
  const updateResponse = (questionId: string, value: any) => {
    setResponses((prev) => ({ ...prev, [questionId]: value }));
    setValue(questionId as keyof UserProfile, value);
  };

  // Submit handler
  const onSubmit = (data: UserProfile) => {
    console.log("Onboarding completed:", data);
    // Here you would typically save to localStorage or send to server
    alert("Onboarding completed! Your preferences have been saved.");
    // Redirect to main app or dashboard

    redirect("/");
  };

  // Render different question types
  const renderQuestion = () => {
    const question = currentQuestionData;
    const currentValue = responses[question.id as keyof UserProfile];

    switch (question.type) {
      case "checkbox":
        return (
          <div className="space-y-3">
            {question.options?.map((option) => (
              <div
                key={typeof option === "string" ? option : option.value}
                className="flex items-start space-x-3"
              >
                <Checkbox
                  id={typeof option === "string" ? option : option.value}
                  checked={
                    Array.isArray(currentValue) &&
                    currentValue.includes(
                      typeof option === "string" ? option : option.value
                    )
                  }
                  onCheckedChange={(checked) => {
                    const current = Array.isArray(currentValue)
                      ? currentValue
                      : [];
                    let updated;

                    if (checked) {
                      // Check max selections limit
                      if (
                        question.maxSelections &&
                        current.length >= question.maxSelections
                      ) {
                        return; // Don't allow more selections
                      }
                      updated = [
                        ...current,
                        typeof option === "string" ? option : option.value,
                      ];
                    } else {
                      updated = current.filter(
                        (v: string) =>
                          v !==
                          (typeof option === "string" ? option : option.value)
                      );
                    }

                    updateResponse(question.id, updated);
                  }}
                  className="mt-1"
                />
                <Label
                  htmlFor={typeof option === "string" ? option : option.value}
                  className="text-base leading-relaxed cursor-pointer flex-1"
                >
                  {typeof option === "string" ? option : option.label}
                </Label>
              </div>
            ))}
            {question.maxSelections && (
              <p className="text-sm text-gray-600 mt-2">
                Selected:{" "}
                {Array.isArray(currentValue) ? currentValue.length : 0} /{" "}
                {question.maxSelections}
              </p>
            )}
          </div>
        );

      case "slider":
        return (
          <div className="space-y-4">
            <Controller
              name={question.id as keyof UserProfile}
              control={control}
              render={({ field }) => (
                <div>
                  <Slider
                    value={[(currentValue as number) || question.min || 1]}
                    onValueChange={(val) => {
                      updateResponse(question.id, val[0]);
                      field.onChange(val[0]);
                    }}
                    min={question.min}
                    max={question.max}
                    step={question.step}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-2">
                    <span>{question.min}</span>
                    <span className="font-semibold text-lg text-blue-600">
                      {currentValue || question.min}
                    </span>
                    <span>{question.max}</span>
                  </div>
                </div>
              )}
            />
          </div>
        );

      case "select":
        return (
          <Select
            onValueChange={(value) => updateResponse(question.id, value)}
            value={currentValue as string}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Please select an option" />
            </SelectTrigger>
            <SelectContent>
              {question.options?.map((option) => (
                <SelectItem
                  key={typeof option === "string" ? option : option.value}
                  value={typeof option === "string" ? option : option.value}
                >
                  {typeof option === "string" ? option : option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case "textarea":
        return (
          <Textarea
            placeholder={question.placeholder}
            value={(currentValue as string) || ""}
            onChange={(e) => updateResponse(question.id, e.target.value)}
            className="min-h-24 resize-none"
          />
        );

      default:
        return null;
    }
  };

  if (isComplete) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <Card className="text-center border-0 shadow-none">
          <CardHeader>
            <CardTitle className="text-2xl text-green-600">
              🎉 Onboarding Complete!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg">
              Thank you for taking the time to personalize your reading
              experience.
            </p>
            <p className="text-gray-600">
              Your preferences have been saved and will be used to customize
              content for you.
            </p>
            <Button onClick={handleSubmit(onSubmit)} size="lg" className="mt-6">
              Start Reading
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 min-h-screen flex flex-col">
      {/* Progress Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-600">
            Question {currentQuestion + 1} of {questions.length}
          </span>
          <span className="text-sm font-medium text-gray-600">
            {Math.round(progress)}% Complete
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question Card */}
      <Card className="flex-1 border-0 shadow-none">
        <CardHeader className="pb-4">
          <div className="text-sm font-medium text-blue-600 mb-2">
            {currentQuestionData.title}
          </div>
          <CardTitle className="text-xl leading-relaxed">
            {currentQuestionData.question}
          </CardTitle>
          {currentQuestionData.description && (
            <p className="text-gray-600 text-base leading-relaxed">
              {currentQuestionData.description}
            </p>
          )}
        </CardHeader>
        <CardContent className="pb-8">{renderQuestion()}</CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center mt-6 pt-4 border-t">
        <Button
          variant="outline"
          onClick={goToPrevious}
          disabled={currentQuestion === 0}
          className="flex items-center space-x-2"
        >
          <ChevronLeft size={16} />
          <span>Previous</span>
        </Button>

        <div className="flex space-x-2">
          <Button
            variant="ghost"
            onClick={() => setIsComplete(true)}
            className="text-gray-500"
          >
            Skip Setup
          </Button>
          <Button onClick={goToNext} className="flex items-center space-x-2">
            <span>
              {currentQuestion === questions.length - 1 ? "Complete" : "Next"}
            </span>
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}
