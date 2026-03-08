"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export interface NavLink {
  href: string
  label: string
  icon: LucideIcon
}

interface NavLinksProps {
  links: NavLink[]
  className?: string
}

export function NavLinks({ links = [], className }: NavLinksProps) {
  const pathname = usePathname()

  // Return null if no links provided
  if (!links || links.length === 0) {
    return null
  }

  return (
    <nav className={cn("flex flex-col gap-1", className)}>
      {links.map((link) => {
        const Icon = link.icon
        const isActive = pathname === link.href || pathname.startsWith(link.href + "/")

        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}

interface NavLinkItemProps {
  href: string
  label: string
  icon: LucideIcon
  className?: string
}

export function NavLinkItem({ href, label, icon: Icon, className }: NavLinkItemProps) {
  const pathname = usePathname()
  const isActive = pathname === href || pathname.startsWith(href + "/")

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        className
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </Link>
  )
}
