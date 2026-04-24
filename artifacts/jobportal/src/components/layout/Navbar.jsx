import { Link, useLocation } from "wouter";
import { Menu, X, ShoppingCart, Bell, BookOpen, LayoutDashboard, User, LogOut, Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth.js";
import { useCart } from "@/hooks/useCart.js";
import { useNotifications } from "@/hooks/useNotifications.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDate } from "@/utils/helpers.js";
import Logo from "@/components/common/Logo.jsx";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/providers", label: "Providers" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const { count } = useCart(user?.id);
  const { items, unread, markRead } = useNotifications();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location]);

  function handleLogout() {
    logout();
    setLocation("/");
  }

  function initials(name) {
    if (!name) return "U";
    return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-transparent bg-transparent backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
        <Logo size="md" />

        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => {
            const active =
              location === link.href || (link.href !== "/" && location.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-2 py-2 text-sm font-semibold transition-all border-b-2 ${
                  active ? "text-purple-600 border-purple-600" : "text-gray-800 border-transparent hover:text-purple-600 hover:border-purple-300"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          {user?.role === "recruiter" && (
            <Link
              href="/dashboard"
              className={`px-2 py-2 text-sm font-medium transition-colors border-b-2 ${
                location.startsWith("/dashboard") ? "text-purple-600 border-purple-600" : "text-gray-700 border-transparent hover:text-gray-900"
              }`}
            >
              Dashboard
            </Link>
          )}
          {user?.role === "seeker" && (
            <Link
              href="/my-learning"
              className={`px-2 py-2 text-sm font-medium transition-colors border-b-2 ${
                location.startsWith("/my-learning") ? "text-purple-600 border-purple-600" : "text-gray-700 border-transparent hover:text-gray-900"
              }`}
            >
              My Learning
            </Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-1.5">
          <DropdownMenu onOpenChange={(o) => o && unread > 0 && markRead()}>
            <DropdownMenuTrigger asChild>
              <button
                aria-label="Notifications"
                className="relative grid h-10 w-10 place-items-center rounded-full hover-elevate border border-transparent hover:border-purple-200 transition-colors"
              >
                <Bell className="h-5 w-5 text-gray-700" />
                {unread > 0 && (
                  <span className="absolute top-1.5 right-1.5 grid h-4 min-w-4 px-1 place-items-center rounded-full bg-purple-600 text-[10px] font-bold text-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-0">
              <div className="px-3 py-2.5 border-b border-border">
                <p className="text-sm font-semibold">Notifications</p>
                <p className="text-xs text-muted-foreground">{items.length} updates</p>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {items.length === 0 ? (
                  <p className="p-6 text-center text-sm text-muted-foreground">You're all caught up.</p>
                ) : (
                  items.map((n) => (
                    <Link key={n.id} href={n.href}>
                      <div className="px-3 py-2.5 hover-elevate cursor-pointer border-b border-border/60 last:border-0">
                        <p className="text-sm font-medium leading-tight">{n.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{n.body}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">{formatDate(n.at)}</p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link href="/cart" aria-label="Cart">
            <button className="relative grid h-10 w-10 place-items-center rounded-full hover-elevate border border-transparent hover:border-purple-200 transition-colors">
              <ShoppingCart className="h-5 w-5 text-gray-700" />
              {count > 0 && (
                <span className="absolute top-1.5 right-1.5 grid h-4 min-w-4 px-1 place-items-center rounded-full bg-purple-600 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </button>
          </Link>

          {user ? (
            <>
              {user.role === "recruiter" ? (
                <Link href="/create-course">
                  <Button className="bg-purple-600 text-white hover:bg-purple-700 ml-1">Create Course</Button>
                </Link>
              ) : null}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="ml-1 flex items-center gap-2 rounded-full pl-1 pr-3 py-1 hover-elevate border border-purple-200/50 hover:border-purple-400 bg-gradient-to-r from-purple-50/50 to-pink-50/50 backdrop-blur-sm transition-all">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-xs font-bold">
                        {initials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-semibold text-gray-900">{user.name.split(" ")[0]}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-2">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setLocation("/profile")}>
                    <User className="h-4 w-4 mr-2" /> My profile
                  </DropdownMenuItem>
                  {user.role === "seeker" ? (
                    <>
                      <DropdownMenuItem onClick={() => setLocation("/my-learning")}>
                        <BookOpen className="h-4 w-4 mr-2" /> My learning
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setLocation("/wishlist")}>
                        <Heart className="h-4 w-4 mr-2" /> Wishlist
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <DropdownMenuItem onClick={() => setLocation("/dashboard")}>
                      <LayoutDashboard className="h-4 w-4 mr-2" /> Instructor dashboard
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="h-4 w-4 mr-2" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="outline" className="ml-1 border-gray-300 text-gray-700 hover:border-gray-400">Log In</Button>
              </Link>
              <Link href="/signup">
                <Button className="bg-purple-600 text-white hover:bg-purple-700">Join Free</Button>
              </Link>
            </>
          )}
        </div>

        <button onClick={() => setOpen((v) => !v)} className="md:hidden grid place-items-center h-10 w-10 rounded-md hover-elevate" aria-label="Toggle menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className="block rounded-md px-3 py-2 text-sm font-medium hover-elevate text-gray-700">
                {link.label}
              </Link>
            ))}
            {user?.role === "recruiter" && (
              <Link href="/dashboard" className="block rounded-md px-3 py-2 text-sm font-medium hover-elevate text-gray-700">
                Dashboard
              </Link>
            )}
            {user?.role === "seeker" && (
              <Link href="/my-learning" className="block rounded-md px-3 py-2 text-sm font-medium hover-elevate text-gray-700">
                My learning
              </Link>
            )}
            <Link href="/cart" className="block rounded-md px-3 py-2 text-sm font-medium hover-elevate text-gray-700">
              Cart {count > 0 && <span className="ml-1 text-purple-600 font-bold">({count})</span>}
            </Link>
            <div className="pt-2 border-t border-gray-200 space-y-2">
              {user ? (
                <>
                  <Link href="/profile">
                    <Button variant="outline" className="w-full border-gray-300 text-gray-700">My profile</Button>
                  </Link>
                  {user.role === "recruiter" && (
                    <Link href="/create-course">
                      <Button className="w-full bg-purple-600 text-white hover:bg-purple-700">Create a Course</Button>
                    </Link>
                  )}
                  <Button variant="outline" className="w-full border-gray-300 text-gray-700" onClick={handleLogout}>Sign out</Button>
                </>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="outline" className="w-full border-gray-300 text-gray-700">Log In</Button>
                  </Link>
                  <Link href="/signup">
                    <Button className="w-full bg-purple-600 text-white hover:bg-purple-700">Join Free</Button>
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
