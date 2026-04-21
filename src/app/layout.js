import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'HivonBlog — AI-Powered Blogging Platform',
  description:
    'A modern blogging platform with AI-generated summaries, role-based access control, and a premium reading experience. Built with Next.js and Supabase.',
  keywords: ['blog', 'AI', 'Next.js', 'Supabase', 'writing'],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
