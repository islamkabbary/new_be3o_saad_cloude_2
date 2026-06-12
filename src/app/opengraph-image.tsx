import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Be3ly — Buy & Sell in Egypt'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #09537C 0%, #1CA499 100%)',
        }}
      >
        {/* Logo / Brand */}
        <div
          style={{
            fontSize: 96,
            fontWeight: 700,
            color: '#ffffff',
            letterSpacing: '-2px',
            marginBottom: 24,
          }}
        >
          Be3ly
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: 36,
            fontWeight: 400,
            color: 'rgba(255,255,255,0.85)',
            textAlign: 'center',
            maxWidth: 700,
          }}
        >
          Buy &amp; Sell Anything in Egypt
        </div>

        {/* Categories bar */}
        <div
          style={{
            display: 'flex',
            gap: 16,
            marginTop: 48,
          }}
        >
          {['Electronics', 'Vehicles', 'Furniture', 'Clothes', 'Jobs'].map((cat) => (
            <div
              key={cat}
              style={{
                background: 'rgba(255,255,255,0.15)',
                borderRadius: 8,
                padding: '8px 20px',
                color: '#ffffff',
                fontSize: 20,
              }}
            >
              {cat}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  )
}
