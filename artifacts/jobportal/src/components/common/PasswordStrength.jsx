import { passwordStrength } from "@/utils/validation.js";

const labels = ["Too weak", "Weak", "Okay", "Strong", "Excellent"];
const colors = ["bg-destructive", "bg-amber-400", "bg-amber-500", "bg-emerald-500", "bg-emerald-600"];

export default function PasswordStrength({ value }) {
  const score = passwordStrength(value || "");
  if (!value) return null;
  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < score ? colors[Math.min(score - 1, 3)] : "bg-muted"
            }`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">
        Strength: <span className="font-medium text-foreground">{labels[score] || labels[0]}</span> ·
        Use upper + lower + number, 8+ chars
      </p>
    </div>
  );
}
