"use client"

import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import { Star, Quote } from "lucide-react"
import { cn } from "@/lib/utils"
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

interface TestimonialsCarouselProps {
  className?: string
  speed?: number // Duration in seconds for one complete cycle
  hoverSlowdown?: number // Animation speed multiplier on hover (1 = normal, 0.5 = half speed)
}

export function TestimonialsCarousel({ 
  className, 
  speed = 20, 
  hoverSlowdown = 0.3 
}: TestimonialsCarouselProps) {
  const [hoveredRow, setHoveredRow] = useState<'first' | 'second' | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Detect mobile device and adjust speed accordingly
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768) // 768px is typical mobile breakpoint
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Calculate responsive speed: much faster on mobile, slightly faster on desktop
  const responsiveSpeed = isMobile ? speed * 0.4 : speed * 0.8 // Mobile: 40% of original speed (60% faster), Desktop: 80% of original speed

  // Duplicate testimonials to create seamless infinite loop
  const duplicatedTestimonials = [...testimonials, ...testimonials]
  
  // Split testimonials into two rows
  const firstRow = duplicatedTestimonials.slice(0, Math.ceil(duplicatedTestimonials.length / 2))
  const secondRow = duplicatedTestimonials.slice(Math.ceil(duplicatedTestimonials.length / 2))

  const handleRowMouseEnter = (row: 'first' | 'second') => {
    setHoveredRow(row)
  }

  const handleRowMouseLeave = () => {
    setHoveredRow(null)
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {/* Gradient overlays for smooth fade effect */}
      <div className="absolute left-0 top-0 z-10 h-full w-32 bg-gradient-to-r from-background to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 z-10 h-full w-32 bg-gradient-to-l from-background to-transparent pointer-events-none" />
      
      <div
        ref={containerRef}
        className="space-y-6"
      >
        {/* First Row */}
        <div
          className="flex gap-6 py-4 testimonials-scroll"
          style={{
            animationName: 'scroll',
            animationDuration: `${responsiveSpeed}s`,
            animationTimingFunction: 'linear',
            animationIterationCount: 'infinite',
            animationPlayState: isMobile ? 'running' : (hoveredRow === 'first' ? 'paused' : 'running'),
          }}
          onMouseEnter={!isMobile ? () => handleRowMouseEnter('first') : undefined}
          onMouseLeave={!isMobile ? handleRowMouseLeave : undefined}
        >
          {firstRow.map((testimonial, index) => (
            <TestimonialCard
              key={`first-${testimonial.id}-${index}`}
              testimonial={testimonial}
              index={index}
            />
          ))}
        </div>

        {/* Second Row - Reverse direction */}
        <div
          className="flex gap-6 py-4 testimonials-scroll"
          style={{
            animationName: 'scroll-reverse',
            animationDuration: `${responsiveSpeed}s`,
            animationTimingFunction: 'linear',
            animationIterationCount: 'infinite',
            animationPlayState: isMobile ? 'running' : (hoveredRow === 'second' ? 'paused' : 'running'),
          }}
          onMouseEnter={!isMobile ? () => handleRowMouseEnter('second') : undefined}
          onMouseLeave={!isMobile ? handleRowMouseLeave : undefined}
        >
          {secondRow.map((testimonial, index) => (
            <TestimonialCard
              key={`second-${testimonial.id}-${index}`}
              testimonial={testimonial}
              index={index}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

interface TestimonialCardProps {
  testimonial: Testimonial
  index: number
}

function TestimonialCard({ testimonial, index }: TestimonialCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.6,
        delay: index * 0.1,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      className="flex-shrink-0 w-80"
    >
      <Card className="h-full bg-card/50 backdrop-blur-sm border-border/50 hover:bg-card/80 transition-colors duration-300">
        <CardContent className="p-6">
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
    </motion.div>
  )
}

// CSS animation for infinite scroll - using CSS custom properties for better performance
const scrollAnimation = `
  @keyframes scroll {
    0% {
      transform: translateX(0);
    }
    100% {
      transform: translateX(-50%);
    }
  }
  
  @keyframes scroll-reverse {
    0% {
      transform: translateX(-50%);
    }
    100% {
      transform: translateX(0);
    }
  }
  
  .line-clamp-4 {
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  
  .testimonials-scroll {
    will-change: transform;
    transform: translateZ(0);
  }
`

// Inject styles only once
if (typeof document !== 'undefined') {
  const existingStyle = document.getElementById('testimonials-carousel-styles')
  if (!existingStyle) {
    const style = document.createElement('style')
    style.id = 'testimonials-carousel-styles'
    style.textContent = scrollAnimation
    document.head.appendChild(style)
  }
}
