import "./globals.css";

export const metadata = {
  title: "ServiceNow Portal Slice",
  description: "Operational and compliance portal prototype",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-100 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
