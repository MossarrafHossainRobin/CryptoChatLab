import { BookOpen, FlaskConical, Home, MessageCircle, Trophy, UserRound } from "lucide-react";

const icons = { BookOpen, FlaskConical, Home, MessageCircle, Trophy, UserRound };
export default function IconMap({ name, ...props }) {
  const Icon = icons[name] || MessageCircle;
  return <Icon {...props} />;
}
