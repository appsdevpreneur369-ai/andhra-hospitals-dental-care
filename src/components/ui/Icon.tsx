import {
  ArrowRight, ArrowUpRight, BadgeCheck, Calendar, CalendarCheck, CalendarClock, Check, ChevronDown, ChevronLeft,
  ChevronRight, CircleAlert, CircleDashed, ClipboardCheck, Clock, ExternalLink, HandHeart, Info, LoaderCircle, LogIn,
  Mail, MapPin, Menu, MessageCircle, Navigation, Phone, Quote, Scan, ShieldCheck, Siren, Smile, Sparkles, Star,
  Stethoscope, TriangleAlert, UserPlus, Users, X, Zap, type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';

// Content refers to icons by kebab-case name. Unknown names fall back to a sparkle.
const ICONS: Record<string, LucideIcon> = {
  'arrow-right': ArrowRight, 'arrow-up-right': ArrowUpRight, 'badge-check': BadgeCheck, calendar: Calendar,
  'calendar-check': CalendarCheck, 'calendar-clock': CalendarClock, check: Check, 'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft, 'chevron-right': ChevronRight, 'circle-alert': CircleAlert, 'circle-dashed': CircleDashed,
  'clipboard-check': ClipboardCheck, clock: Clock, 'external-link': ExternalLink, 'hand-heart': HandHeart, info: Info,
  loader: LoaderCircle, 'log-in': LogIn, mail: Mail, 'map-pin': MapPin, menu: Menu, 'message-circle': MessageCircle,
  navigation: Navigation, phone: Phone, quote: Quote, scan: Scan, 'shield-check': ShieldCheck, siren: Siren, smile: Smile,
  sparkles: Sparkles, star: Star, stethoscope: Stethoscope, 'triangle-alert': TriangleAlert, 'user-plus': UserPlus,
  users: Users, x: X, zap: Zap,
};

/** One tooth outline (crown with two roots) that the dental icons are drawn on. */
const TOOTH = 'M7.5 3.2C5.2 3.4 4 5.3 4.2 7.8c.2 2.3 1.2 3.6 1.6 5.9.5 2.9.8 6.8 2.4 6.8 1.5 0 1.5-4.6 3.8-4.6s2.3 4.600 3.8 4.6c1.600 0 1.900-3.900 2.4-6.800.4-2.300 1.400-3.600 1.600-5.900.2-2.500-1-4.400-3.300-4.600-1.800-.2-2.900.8-4.500.8s-2.700-1-4.500-.8Z';

// Dental icons drawn for this site (the icon library has no dentistry set). 24×24, stroke = currentColor.
const DENTAL: Record<string, ReactNode> = {
  tooth: <path d={TOOTH} />,
  root: (
    <>
      <path d={TOOTH} />
      <path d="M9 8.5c1 1 1.800 1 3 1s2 0 3-1M9.6 9.500c0 3-.4 5.500-1.200 7.800M14.400 9.500c0 3 .4 5.500 1.200 7.800" />
    </>
  ),
  braces: (
    <>
      <path d={TOOTH} />
      <path d="M1.500 9.500h21" />
      <rect x="9.500" y="7.500" width="5" height="4" rx="1" fill="currentColor" stroke="none" />
    </>
  ),
  aligner: (
    <>
      <path d="M3 6c0 8.500 3.600 13.500 9 13.500S21 14.500 21 6c-1.800-.8-3-.3-3.300 1-.5 2-.8 3-2 3s-1.500-1.200-1.900-2.500c-.3-1-.9-1.500-1.800-1.500s-1.500.5-1.800 1.500C9.800 8.800 9.500 10 8.3 10s-1.500-1-2-3C6 5.700 4.800 5.200 3 6Z" />
    </>
  ),
  implant: (
    <>
      <path d="M7 3.500C5.700 4 5.300 5.400 5.700 6.800c.4 1.300 1.100 2 1.400 3.200h9.800c.3-1.200 1-1.9 1.4-3.200.4-1.400 0-2.800-1.3-3.300-1.800-.7-2.9.6-5 .6s-3.200-1.3-5-.6Z" />
      <path d="M10 10v8.500l2 2.500 2-2.500V10M8.500 12.500h7M8.8 15h6.4M9.300 17.500h5.4" />
    </>
  ),
  surgery: (
    <>
      <path d={TOOTH} />
      <path d="M12 7v6M9 10h6" />
    </>
  ),
  crown: (
    <>
      <path d="M4.500 8 6 3.500l3.200 2.600L12 2.500l2.800 3.600L18 3.500 19.500 8Z" />
      <path d="M6 10.500c0 2 .8 3 1.100 4.900.4 2.400.7 5.600 2 5.600 1.300 0 1.100-3.800 2.900-3.800s1.600 3.800 2.900 3.800c1.300 0 1.600-3.200 2-5.600.3-1.900 1.100-2.900 1.100-4.9Z" />
    </>
  ),
  denture: (
    <>
      <path d="M2.500 9c0-3 4.300-5 9.500-5s9.500 2 9.500 5c0 1-.5 1.500-1.500 1.500H4c-1 0-1.500-.5-1.500-1.5Z" />
      <path d="M4.500 10.500V14a1.500 1.500 0 0 0 3 0 1.500 1.500 0 0 0 3 0 1.500 1.500 0 0 0 3 0 1.500 1.500 0 0 0 3 0 1.500 1.500 0 0 0 3 0v-3.5" />
      <path d="M5 19.500c2 1 4.400 1.500 7 1.500s5-.5 7-1.5" />
    </>
  ),
};

export function Icon({ name, className = 'h-5 w-5', strokeWidth = 1.8 }: { name: string; className?: string; strokeWidth?: number }) {
  const dental = DENTAL[name];
  if (dental) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth * 0.9} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" focusable="false">
        {dental}
      </svg>
    );
  }
  const C = ICONS[name] ?? Sparkles;
  return <C className={className} strokeWidth={strokeWidth} aria-hidden="true" focusable="false" />;
}

/** WhatsApp glyph (lucide ships no brand marks). */
export function WhatsAppIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" focusable="false">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}
