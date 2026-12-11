
import Link from "next/link";

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "80vh",
        display: "grid",
        placeItems: "center",
        textAlign: "center",
        padding: "24px",
      }}
    >
      <div>
        <h1 style={{ fontSize: "64px", color: "#b58b67" }}>
          404
        </h1>
        <h2>الصفحة غير موجودة</h2>
        <p>عذرًا، الصفحة التي تبحث عنها غير متاحة.</p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            padding: "12px 25px",
            background: "#b58b67",
            color: "white",
            borderRadius: "8px",
            marginTop: "15px",
          }}
        >
          العودة للمتجر
        </Link>
      </div>
    </main>
  );
}
