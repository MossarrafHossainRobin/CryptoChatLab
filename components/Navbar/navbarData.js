import {
  BookOpen,
  Bot,
  FlaskConical,
  Home,
  LockKeyhole,
  MessageCircle,
  ShieldCheck,
  Trophy,
  UserRound,
} from "lucide-react";

export const mainNavigation = [
  {
    id: "home",
    label: "Home",
    href: "/",
    icon: Home,
    public: true,
  },
  {
    id: "learn",
    label: "Learn",
    href: "/learn",
    icon: BookOpen,
    public: true,
  },
  {
    id: "algorithms",
    label: "Algorithms",
    href: "/algorithm",
    icon: FlaskConical,
    public: true,
  },
  {
    id: "chat",
    label: "Messenger",
    href: "/chat",
    icon: MessageCircle,
    protected: true,
  },
  {
    id: "challenges",
    label: "Challenges",
    href: "/challenges",
    icon: Trophy,
    public: true,
  },
  {
    id: "profile",
    label: "Profile",
    href: "/profile",
    icon: UserRound,
    protected: true,
  },
];

export const algorithmNavigation = [
  {
    id: "caesar",
    label: "Caesar Cipher",
    href: "/algorithm/caesar",
  },
  {
    id: "multiplicative",
    label: "Multiplicative Cipher",
    href: "/algorithm/multiplicative",
  },
  {
    id: "affine",
    label: "Affine Cipher",
    href: "/algorithm/affine",
  },
  {
    id: "playfair",
    label: "Playfair Cipher",
    href: "/algorithm/playfair",
  },
  {
    id: "autokey",
    label: "Autokey Cipher",
    href: "/algorithm/autokey",
  },
  {
    id: "vigenere",
    label: "Vigenère Cipher",
    href: "/algorithm/vigenere",
  },
  {
    id: "rail-fence",
    label: "Rail Fence Cipher",
    href: "/algorithm/rail-fence",
  },
  {
    id: "columnar-transposition",
    label: "Columnar Transposition",
    href: "/algorithm/columnar-transposition",
  },
  {
    id: "des",
    label: "DES",
    href: "/algorithm/des",
  },
  {
    id: "aes",
    label: "AES",
    href: "/algorithm/aes",
  },
  {
    id: "rsa",
    label: "RSA",
    href: "/algorithm/rsa",
  },
];

export const quickActions = [
  {
    id: "cryptobot",
    label: "CryptoBot",
    href: "/chat?conversation=crypto-bot",
    icon: Bot,
  },
  {
    id: "security",
    label: "Security Lab",
    href: "/algorithm",
    icon: ShieldCheck,
  },
  {
    id: "login",
    label: "Login",
    href: "/login",
    icon: LockKeyhole,
  },
];