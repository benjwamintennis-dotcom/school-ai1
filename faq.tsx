"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, ChevronUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { fadeIn, easing } from "@/lib/animations"

interface FAQItem {
  question: string
  answer: string
}

interface FAQProps {
  items: FAQItem[]
  className?: string
}

export function FAQ({ items, className }: FAQProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const toggleItem = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <motion.div
      variants={fadeIn}
      initial="initial"
      animate="animate"
      className={cn("space-y-4", className)}
    >
      {items.map((item, index) => (
        <FAQItem
          key={index}
          question={item.question}
          answer={item.answer}
          isOpen={openIndex === index}
          onToggle={() => toggleItem(index)}
          index={index}
        />
      ))}
    </motion.div>
  )
}

interface FAQItemProps {
  question: string
  answer: string
  isOpen: boolean
  onToggle: () => void
  index: number
}

function FAQItem({ question, answer, isOpen, onToggle, index }: FAQItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
             transition={{
         duration: 0.5,
         delay: index * 0.1,
         ease: [0.25, 0.46, 0.45, 0.94],
       }}
      className="border border-border rounded-lg bg-card hover:bg-accent/5 transition-colors duration-200"
    >
             <button
         onClick={onToggle}
         className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-accent/5 transition-colors duration-200 rounded-lg cursor-pointer"
       >
        <h3 className="font-semibold text-foreground text-lg leading-relaxed">
          {question}
        </h3>
                 <motion.div
           animate={{ rotate: isOpen ? 180 : 0 }}
           transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
           className="flex-shrink-0 ml-4"
         >
          {isOpen ? (
            <ChevronUp className="h-5 w-5 text-accent" />
          ) : (
            <ChevronDown className="h-5 w-5 text-muted-foreground" />
          )}
        </motion.div>
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
                         transition={{
               duration: 0.4,
               ease: [0.25, 0.46, 0.45, 0.94],
             }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-4">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                                 transition={{
                   duration: 0.3,
                   delay: 0.1,
                   ease: [0.25, 0.46, 0.45, 0.94],
                 }}
                className="text-muted-foreground leading-relaxed"
              >
                {answer}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
