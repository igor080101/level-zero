// O zero de pixels com a peça fora do lugar: o problema que a pessoa vai encaixar.
export default function Logo({ size = 30, color = "currentColor" }) {
  return (
    <svg width={size} height={size * 1.05} viewBox="-0.5 -0.8 8.2 8.6" aria-hidden="true">
      <path fill={color} d="M2 0h4v1H2zM1 1h1v5H1zM5 2h1v4H5zM2 6h3v1H2z" />
      <rect x="6.15" y="-0.15" width="1" height="1" fill="#FFC21A" />
    </svg>
  );
}
