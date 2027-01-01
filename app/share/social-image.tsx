import { ImageResponse } from "next/og";
export function socialImage(title: string, jpeg: string, topic?: string) {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        position: "relative",
        color: "#fff",
        background: "#050c17",
      }}
    >
      <img
        width={topic ? 1275 : 1418}
        height={630}
        style={{ position: "absolute", right: topic ? -320 : 0, top: 0 }}
        src={"data:image/jpeg;base64," + jpeg}
        alt=""
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          padding: "66px 72px",
          backgroundImage: topic
            ? "linear-gradient(90deg,#050c17 43%,rgba(5,12,23,0.12) 85%)"
            : "linear-gradient(90deg,#050c17 20%,rgba(5,12,23,0.58) 55%,rgba(5,12,23,0) 74%)",
        }}
      >
        <div style={{ display: "flex", fontSize: 46, letterSpacing: -2, fontWeight: 700 }}>
          <svg
            width={52}
            height={50}
            style={{ marginRight: 15 }}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 46"
          >
            <path fill="#ff712d" d="M1 2 17 11 24 9 31 11 47 2 43 24 46 28 32 36 24 44 16 36 2 28 5 24Z" />
            <path fill="#ff9e4f" d="M1 2 17 11 24 9 11 23 5 24ZM47 2 31 11 24 9 37 23 43 24Z" />
            <path
              fill="#08101e"
              d="M6 9 15 14 9 20ZM42 9 33 14 39 20ZM2 28 16 26 22 34 11 29 17 36ZM46 28 32 26 26 34 37 29 31 36ZM20 38H28L24 42Z"
            />
            <path fill="#fff4df" d="m10 23 8 2 2 4-6-2ZM38 23 30 25 28 29 34 27Z" />
          </svg>{" "}
          Foxlune
        </div>
        <div
          style={{
            display: "flex",
            flexGrow: 1,
            alignItems: "center",
            fontSize: title.length > 100 ? 38 : title.length > 65 ? 48 : title.length > 44 ? 60 : 68,
            wordBreak: "break-word",
            lineHeight: 1.1,
            fontWeight: 700,
            width: 655,
            letterSpacing: -2,
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: topic && topic.length > 30 ? 19 : 24,
            color: "#ff914e",
            letterSpacing: 3,
          }}
        >
          {(topic || "Kozhikode, Kerala").toUpperCase()}
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
