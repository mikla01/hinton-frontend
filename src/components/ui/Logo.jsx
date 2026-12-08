export default function Logo({ size = 36, className = "" }) {
  return (
    <img
      src="/hinton-logo.png"
      alt="HINTON"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`shrink-0 rounded-xl object-cover ${className}`}
    />
  );
}
