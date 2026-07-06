import MathCurveLoader from "@/components/ui/math-curve-loader";

export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <MathCurveLoader curve="Rose Four" size={140} color="var(--brand)" />
    </div>
  );
}
