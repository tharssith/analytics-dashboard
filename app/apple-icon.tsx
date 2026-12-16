import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 180,
          height: 180,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0B0D1A",
          borderRadius: 40,
        }}
      >
        <svg width="120" height="110" viewBox="0 0 44 40">
          <rect x="2" y="5" width="26" height="8" rx="4" fill="#A5A6FF" />
          <rect x="2" y="16" width="34" height="8" rx="4" fill="#A5A6FF" fillOpacity="0.55" />
          <rect x="2" y="27" width="20" height="8" rx="4" fill="#A5A6FF" fillOpacity="0.3" />
          <circle cx="37" cy="9" r="6" fill="#FF6B4A" />
          <path
            d="M34.3 9.2 L36.3 11.2 L39.8 7.2"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    size,
  );
}
