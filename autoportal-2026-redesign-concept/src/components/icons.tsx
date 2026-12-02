// Single icon library for the whole site: Lucide (stroke 1.75) + three brand marks drawn in the same style.
export {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  BatteryCharging,
  BookOpen,
  Building2,
  Calculator,
  Calendar,
  Camera,
  Car,
  CarFront,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clapperboard,
  Clock,
  Cog,
  Eye,
  Flag,
  Fuel,
  Gauge,
  GraduationCap,
  Heart,
  Images,
  Info,
  KeyRound,
  Landmark,
  LayoutGrid,
  ListFilter,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  MessagesSquare,
  Minus,
  Newspaper,
  Phone,
  Play,
  Plus,
  Receipt,
  Route,
  Scale,
  Search,
  Send,
  Settings2,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  UserRound,
  Wrench,
  X,
  Zap,
  Rows3,
  LoaderCircle,
  TriangleAlert,
  Armchair,
  ExternalLink,
} from "lucide-react";

type P = React.SVGProps<SVGSVGElement> & { size?: number };

const base = (size = 20) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export function Youtube({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="m10 9.5 5 2.5-5 2.5z" fill="currentColor" />
    </svg>
  );
}

export function Linkedin({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 10.5V16M8 7.8v.1M12 16v-3.2a2.3 2.3 0 0 1 4.6 0V16M12 10.5V16" />
    </svg>
  );
}

export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <rect width="40" height="40" rx="12" fill="#ff5a1f" />
      <path d="M8.5 27a11.5 11.5 0 1 1 23 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path d="m20 27 6.5-9" stroke="#0a0d13" strokeWidth="3" strokeLinecap="round" />
      <circle cx="20" cy="27" r="2.6" fill="#0a0d13" />
    </svg>
  );
}
