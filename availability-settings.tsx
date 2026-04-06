"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { Loader2, Clock } from "lucide-react"

interface AvailabilitySettingsProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

const DAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
]

export function AvailabilitySettings({ open, onOpenChange }: AvailabilitySettingsProps) {
    const [availability, setAvailability] = useState<number[]>(Array(7).fill(0)) // Index 0=Sunday
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)

    // Load availability
    useEffect(() => {
        if (open) {
            fetchAvailability()
        }
    }, [open])

    const fetchAvailability = async () => {
        setLoading(true)
        try {
            const res = await fetch("/api/calendar/availability")
            const json = await res.json()
            if (json.success && Array.isArray(json.data)) {
                const newAvail = Array(7).fill(0)
                json.data.forEach((item: any) => {
                    if (item.day_of_week >= 0 && item.day_of_week <= 6) {
                        newAvail[item.day_of_week] = item.available_minutes / 60 // Convert to hours for display
                    }
                })
                setAvailability(newAvail)
            }
        } catch (error) {
            console.error("Failed to load availability", error)
            toast.error("Failed to load availability settings")
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        setSaving(true)
        try {
            // Convert hours to minutes
            const payload = availability.map((hours, index) => ({
                day_of_week: index,
                available_minutes: Math.round(hours * 60)
            }))

            const res = await fetch("/api/calendar/availability", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ availability: payload })
            })

            if (!res.ok) throw new Error("Failed to save")

            toast.success("Availability settings saved")
            onOpenChange(false)
        } catch (error) {
            console.error("Failed to save availability", error)
            toast.error("Failed to save availability settings")
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px] bg-card/90 backdrop-blur-2xl border-border/50 rounded-[2rem] shadow-2xl">
                <DialogHeader>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-primary/10 rounded-xl">
                            <Clock className="h-5 w-5 text-primary" />
                        </div>
                        <DialogTitle className="text-2xl font-black">Study Hours</DialogTitle>
                    </div>
                    <DialogDescription className="font-medium text-muted-foreground/80">
                        Define your daily study capacity. The AI Coach uses this to optimize your workload.
                    </DialogDescription>
                </DialogHeader>

                {loading ? (
                    <div className="flex justify-center p-12">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    </div>
                ) : (
                    <div className="grid gap-4 py-6">
                        {DAYS.map((day, index) => (
                            <div key={day} className="flex items-center justify-between gap-4 p-2 rounded-xl hover:bg-accent/50 transition-colors">
                                <Label htmlFor={`day-${index}`} className="font-bold text-sm w-24">
                                    {day}
                                </Label>
                                <div className="flex items-center gap-3 bg-background/50 p-1 rounded-xl border border-border/50">
                                    <Input
                                        id={`day-${index}`}
                                        type="number"
                                        min="0"
                                        max="24"
                                        step="0.5"
                                        value={availability[index]}
                                        onChange={(e) => {
                                            const val = parseFloat(e.target.value)
                                            const newAvail = [...availability]
                                            newAvail[index] = isNaN(val) ? 0 : val
                                            setAvailability(newAvail)
                                        }}
                                        className="w-16 h-8 border-none bg-transparent text-center font-bold px-1 focus-visible:ring-0"
                                    />
                                    <span className="text-[10px] uppercase font-black text-muted-foreground pr-3">hrs</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="flex items-center space-x-3 px-2">
                    <Switch id="repeat-weekly" checked={true} disabled className="data-[state=checked]:bg-primary/50" />
                    <Label htmlFor="repeat-weekly" className="text-sm font-semibold text-muted-foreground uppercase tracking-widest text-[10px]">Auto-repeat weekly</Label>
                </div>

                <DialogFooter className="mt-8">
                    <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={saving} className="rounded-xl font-bold">
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={saving || loading} className="bg-primary rounded-xl font-black px-8 shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
                        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Config
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
