"use client"

import { cn } from "@/lib/utils"
import { Marquee } from "./marquee"
import { Star, Quote } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "./avatar"
import { Card, CardContent } from "./card"

interface Testimonial {
  id: number
  name: string
  role: string
  company: string
  avatar: string
  rating: number
  content: string
  initials: string
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Sarah Chen",
    role: "High School Student",
    company: "Lincoln High",
    avatar: "/placeholder-user.jpg",
    rating: 5,
    content: "This AI study assistant has completely transformed how I approach my homework. The personalized explanations and step-by-step guidance have helped me understand complex topics that I used to struggle with.",
    initials: "SC"
  },
  {
    id: 2,
    name: "Marcus Rodriguez",
    role: "College Freshman",
    company: "State University",
    avatar: "/placeholder-user.jpg",
    rating: 5,
    content: "The quiz feature is incredible! It adapts to my learning pace and focuses on areas where I need improvement. My grades have improved significantly since I started using this tool.",
    initials: "MR"
  },
  {
    id: 3,
    name: "Emily Thompson",
    role: "Graduate Student",
    company: "Tech Institute",
    avatar: "/placeholder-user.jpg",
    rating: 5,
    content: "As a grad student, I need to process large amounts of information quickly. This AI assistant helps me break down complex research papers and create study summaries efficiently.",
    initials: "ET"
  },
  {
    id: 4,
    name: "David Kim",
    role: "Parent",
    company: "Home Educator",
    avatar: "/placeholder-user.jpg",
    rating: 5,
    content: "I was skeptical about AI tutors, but this platform has been amazing for my daughter's learning. It's patient, thorough, and adapts to her learning style perfectly.",
    initials: "DK"
  },
  {
    id: 5,
    name: "Lisa Patel",
    role: "Online Student",
    company: "Virtual Academy",
    avatar: "/placeholder-user.jpg",
    rating: 5,
    content: "The note-taking feature with AI organization is a game-changer. It helps me structure my thoughts and retain information much better than traditional note-taking methods.",
    initials: "LP"
  },
  {
    id: 6,
    name: "James Wilson",
    role: "Adult Learner",
    company: "Career Transition",
    avatar: "/placeholder-user.jpg",
    rating: 5,
    content: "Returning to education after years in the workforce was daunting, but this AI assistant made the transition smooth. It explains concepts in practical terms I can relate to.",
    initials: "JW"
  },
  {
    id: 7,
    name: "Aisha Hassan",
    role: "International Student",
    company: "Global University",
    avatar: "/placeholder-user.jpg",
    rating: 5,
    content: "English isn't my first language, and this tool has been incredibly helpful in understanding academic concepts. The explanations are clear and the language support is excellent.",
    initials: "AH"
  },
  {
    id: 8,
    name: "Ryan O'Connor",
    role: "Special Needs Student",
    company: "Inclusive Learning",
    avatar: "/placeholder-user.jpg",
    rating: 5,
    content: "The adaptive learning features have been life-changing for me. The AI understands my learning challenges and provides support in ways that traditional methods never could.",
    initials: "RO"
  },
  {
    id: 9,
    name: "Maria Garcia",
    role: "Middle School Student",
    company: "Central Middle",
    avatar: "/placeholder-user.jpg",
    rating: 5,
    content: "Math used to be my worst subject, but now I actually enjoy it! The AI breaks down problems in ways that make sense to me and gives me confidence.",
    initials: "MG"
  },
  {
    id: 10,
    name: "Alex Johnson",
    role: "Homeschool Student",
    company: "Independent Learning",
    avatar: "/placeholder-user.jpg",
    rating: 5,
    content: "Being homeschooled, I don't always have access to teachers. This AI assistant fills that gap perfectly and helps me stay on track with my studies.",
    initials: "AJ"
  },
  {
    id: 11,
    name: "Sophie Williams",
    role: "University Student",
    company: "Metro University",
    avatar: "/placeholder-user.jpg",
    rating: 5,
    content: "The study planner feature is amazing! It helps me organize my time efficiently and ensures I never miss important deadlines or assignments.",
    initials: "SW"
  },
  {
    id: 12,
    name: "Carlos Mendez",
    role: "Community College Student",
    company: "City College",
    avatar: "/placeholder-user.jpg",
    rating: 5,
    content: "As a working student, I need flexible study options. This platform adapts to my schedule and helps me make the most of my limited study time.",
    initials: "CM"
  }
]

// Split testimonials into rows for the 3D marquee effect
const firstRow = testimonials.slice(0, testimonials.length / 2)
const secondRow = testimonials.slice(testimonials.length / 2)
const thirdRow = testimonials.slice(0, testimonials.length / 2)
const fourthRow = testimonials.slice(testimonials.length / 2)

const TestimonialCard = ({ testimonial }: { testimonial: Testimonial }) => {
  return (
    <Card
      className={cn(
        "relative h-full w-72 cursor-pointer overflow-hidden rounded-xl border p-4 flex-shrink-0",
        // light styles
        "border-gray-950/[.1] bg-gray-950/[.01] hover:bg-gray-950/[.05]",
        // dark styles
        "dark:border-gray-50/[.1] dark:bg-gray-50/[.10] dark:hover:bg-gray-50/[.15]"
      )}
    >
      <CardContent className="p-0">
        {/* Quote icon */}
        <div className="mb-4">
          <Quote className="h-6 w-6 text-primary/60" />
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-4">
          {[...Array(testimonial.rating)].map((_, i) => (
            <Star
              key={i}
              className="h-4 w-4 fill-yellow-400 text-yellow-400"
            />
          ))}
        </div>

        {/* Content */}
        <p className="text-sm text-muted-foreground leading-relaxed mb-6 line-clamp-4">
          "{testimonial.content}"
        </p>

        {/* Author */}
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
            <AvatarFallback className="bg-primary/10 text-primary font-medium">
              {testimonial.initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-foreground truncate">
              {testimonial.name}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {testimonial.role} • {testimonial.company}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function TestimonialsMarquee() {
  return (
    <div className="relative flex h-[500px] w-full flex-row items-center justify-center gap-6 overflow-hidden [perspective:500px]">
      <div
        className="flex flex-row items-center gap-6"
        style={{
          transform:
            "translateX(-50px) translateY(0px) translateZ(-50px) rotateX(10deg) rotateY(-5deg) rotateZ(5deg)",
        }}
      >
        <Marquee pauseOnHover vertical className="[--duration:40s]">
          {firstRow.map((testimonial) => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} />
          ))}
        </Marquee>
        <Marquee reverse pauseOnHover className="[--duration:40s]" vertical>
          {secondRow.map((testimonial) => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} />
          ))}
        </Marquee>
        <Marquee reverse pauseOnHover className="[--duration:40s]" vertical>
          {thirdRow.map((testimonial) => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} />
          ))}
        </Marquee>
        <Marquee pauseOnHover className="[--duration:40s]" vertical>
          {fourthRow.map((testimonial) => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} />
          ))}
        </Marquee>
      </div>

      <div className="from-background pointer-events-none absolute inset-x-0 top-0 h-1/6 bg-gradient-to-b"></div>
      <div className="from-background pointer-events-none absolute inset-x-0 bottom-0 h-1/6 bg-gradient-to-t"></div>
      <div className="from-background pointer-events-none absolute inset-y-0 left-0 w-1/6 bg-gradient-to-r"></div>
      <div className="from-background pointer-events-none absolute inset-y-0 right-0 w-1/6 bg-gradient-to-l"></div>
    </div>
  )
}
