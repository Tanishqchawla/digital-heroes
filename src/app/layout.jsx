import "./globals.css";
import { Toaster } from "sonner";
import { NotificationProvider } from "@/components/ui/notification-provider";
export const metadata = {
  title: "Digital Heroes — Print made personal",
  description: "Configure, design and order custom print products."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
         <NotificationProvider>
             {children}
         </NotificationProvider>
     
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
