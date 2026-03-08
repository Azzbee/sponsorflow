"use client"

import React from "react"
import Link from "next/link"
import {
  LayoutDashboard,
  Users,
  Building2,
  FileText,
  Settings,
  Target,
  TrendingUp,
  Bell,
  Mail,
  BarChart3,
} from "lucide-react"
import { NavLinks } from "./nav-links"
import { Separator } from "@/components/ui/separator"

const navLinks = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/analytics",
    label: "Analytics",
    icon: BarChart3,
  },
  {
    href: "/pipeline",
    label: "Pipeline",
    icon: Target,
  },
  {
    href: "/companies",
    label: "Companies",
    icon: Building2,
  },
  {
    href: "/templates",
    label: "Templates",
    icon: Mail,
  },
  {
    href: "/reminders",
    label: "Reminders",
    icon: Bell,
  },
  {
    href: "/deals",
    label: "Deals",
    icon: TrendingUp,
  },
  {
    href: "/content",
    label: "Content",
    icon: FileText,
  },
]

const settingsLinks = [
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
  },
]

export function Sidebar() {
  return (
    <div className="flex h-full w-64 flex-col border-r bg-background">
      {/* Logo */}
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <TrendingUp className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold">SponsorFlow</span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-auto py-4">
        <div className="px-3">
          <NavLinks links={navLinks} />
        </div>

        <Separator className="my-4" />

        <div className="px-3">
          <NavLinks links={settingsLinks} />
        </div>
      </div>

      {/* User Info / Footer */}
      <div className="border-t p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            U
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium truncate">User Name</p>
            <p className="text-xs text-muted-foreground truncate">user@example.com</p>
          </div>
        </div>
      </div>
    </div>
  )
}
