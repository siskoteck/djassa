import { ImageResponse } from "next/og";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ size: string }> }
) {
  const { size } = await params;
  const isMaskable = size === "maskable";
  const px = size === "192" ? 192 : 512;
  const svgSize = isMaskable ? Math.round(px * 0.68) : Math.round(px * 0.84);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(180deg, #10b981 0%, #047857 100%)",
          borderRadius: isMaskable ? 0 : Math.round(px * 0.22),
        }}
      >
        <svg viewBox="0 0 512 512" width={svgSize} height={svgSize}>
          <g transform="translate(256 256) rotate(-42)">
            <path d="M-135 -85 H45 L145 0 L45 85 H-135 C-152 85, -165 72, -165 55 V-55 C-165 -72, -152 -85, -135 -85 Z" fill="#ffffff" />
            <circle cx="-105" cy="0" r="22" fill="#059669" />
            <rect x="-55" y="-26" width="110" height="20" rx="10" fill="#10b981" />
            <rect x="-55" y="10" width="75" height="16" rx="8" fill="#a7f3d0" />
          </g>
        </svg>
      </div>
    ),
    { width: px, height: px }
  );
}