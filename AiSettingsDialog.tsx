"use client"

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Clock, Calculator, Zap } from "lucide-react"

interface AiSettings {
    defaultStartTime: string
    maxAssignmentsPerDay: number
    maxHoursPerDay: number
}

interface AiSettingsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    settings: AiSettings
    onSave: (settings: AiSettings) => void
}

export function AiSettingsDialog({
    open,
    onOpenChange,
    settings,
    onSave
}: AiSettingsDialogProps) {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        onSave({
            defaultStartTime: formData.get("defaultStartTime") as string,
            maxAssignmentsPerDay: parseInt(formData.get("maxAssignmentsPerDay") as string),
            maxHoursPerDay: parseInt(formData.get("maxHoursPerDay") as string),
        })
        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px] bg-card/90 backdrop-blur-2xl border-border/50 rounded-[2rem] shadow-2xl">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-black flex items-center gap-2">
                        AI Coach Engine <Zap className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                    </DialogTitle>
                    <DialogDescription className="font-medium text-muted-foreground/80">
                        Fine-tune how the AI orchestrates your study schedule.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 py-4">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="defaultStartTime" className="text-sm font-bold flex items-center gap-2">
                                <Clock className="h-4 w-4" /> Default Start Time
                            </Label>
                            <Input
                                id="defaultStartTime"
                                name="defaultStartTime"
                                type="time"
                                defaultValue={settings.defaultStartTime}
                                className="bg-background/50 border-border/50 rounded-xl h-11"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="maxAssignmentsPerDay" className="text-sm font-bold flex items-center gap-2">
                                <Calculator className="h-4 w-4" /> Max Assignments / Day
                            </Label>
                            <Input
                                id="maxAssignmentsPerDay"
                                name="maxAssignmentsPerDay"
                                type="number"
                                min="1"
                                max="10"
                                defaultValue={settings.maxAssignmentsPerDay}
                                className="bg-background/50 border-border/50 rounded-xl h-11"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="maxHoursPerDay" className="text-sm font-bold flex items-center gap-2">
                                <Clock className="h-4 w-4" /> Max Study Hours / Day
                            </Label>
                            <Input
                                id="maxHoursPerDay"
                                name="maxHoursPerDay"
                                type="number"
                                min="1"
                                max="16"
                                defaultValue={settings.maxHoursPerDay}
                                className="bg-background/50 border-border/50 rounded-xl h-11"
                            />
                        </div>
                    </div>

                    <DialogFooter className="pt-4">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            className="rounded-xl font-bold"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="bg-primary rounded-xl font-black px-8 shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
                        >
                            Update Engine
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
