import { Link, useLocation } from "wouter";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import logoUrl from "/connect2code-logo.png?url";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/providers", label: "Providers" },
];

export default function Navbar() {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    logout();
    setLocation("/");
  }

  function initials(name) {
    if (!name) return "U";
    return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <img src={import.meta.env.BASE_URL + "connect2code-logo.png"} alt="Connect2Code" className="h-9 w-9 rounded-lg object-contain transition-transform group-hover:scale-105" />
          <span className="text-xl font-bold tracking-tight">
            connect<span className="text-primary">2</span>code
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const active = location === link.href || (link.href !== "/" && location.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${active ? "text-primary" : "text-foreground/70 hover:text-foreground"}`}
              >
                {link.label}
              </Link>
            );
          })}
          {user?.role === "recruiter" && (
            <Link
              href="/dashboard"
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${location.startsWith("/dashboard") ? "text-primary" : "text-foreground/70 hover:text-foreground"}`}
            >
              Dashboard
            </Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              {user.role === "recruiter" ? (
                <Link href="/create-course">
                  <Button className="bg-primary text-primary-foreground hover:opacity-90">Create a Course</Button>
                </Link>
              ) : null}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full pl-1 pr-3 py-1 hover-elevate border border-transparent hover:border-border transition-colors">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-semibold">
                        {initials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">{user.name.split(" ")[0]}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <div className="px-2 py-2">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setLocation("/profile")}>My profile</DropdownMenuItem>
                  {user.role === "recruiter" && (
                    <DropdownMenuItem onClick={() => setLocation("/dashboard")}>Instructor dashboard</DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">Sign out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="outline">Log In</Button>
              </Link>
              <Link href="/signup">
                <Button className="bg-primary text-primary-foreground hover:opacity-90">Join Free</Button>
              </Link>
            </>
          )}
        </div>

        <button onClick={() => setOpen((v) => !v)} className="md:hidden grid place-items-center h-10 w-10 rounded-md hover-elevate" aria-label="Toggle menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background">
          <div className="mx-auto max-w-7xl px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="block rounded-md px-3 py-2 text-sm font-medium hover-elevate">
                {link.label}
              </Link>
            ))}
            {user?.role === "recruiter" && (
              <Link href="/dashboard" onClick={() => setOpen(false)} className="block rounded-md px-3 py-2 text-sm font-medium hover-elevate">
                Dashboard
              </Link>
            )}
            <div className="pt-2 border-t border-border space-y-2">
              {user ? (
                <>
                  <Link href="/profile" onClick={() => setOpen(false)}>
                    <Button variant="outline" className="w-full">My profile</Button>
                  </Link>
                  {user.role === "recruiter" && (
                    <Link href="/create-course" onClick={() => setOpen(false)}>
                      <Button className="w-full bg-primary text-primary-foreground">Create a Course</Button>
                    </Link>
                  )}
                  <Button variant="outline" className="w-full" onClick={() => { handleLogout(); setOpen(false); }}>Sign out</Button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setOpen(false)}>
                    <Button variant="outline" className="w-full">Log In</Button>
                  </Link>
                  <Link href="/signup" onClick={() => setOpen(false)}>
                    <Button className="w-full bg-primary text-primary-foreground">Join Free</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
