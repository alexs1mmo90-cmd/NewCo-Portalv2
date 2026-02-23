'use client';

export default function ShipDebitLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="w-full overflow-hidden">
      {children}
    </div>
  );
}
