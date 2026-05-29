
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'Ayurvedic Traceability',
    description: 'Verified traceability for herbal products',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: `
                            window.addEventListener('error', (event) => {
                                if (
                                    (event.filename && (event.filename.includes('chrome-extension') || event.filename.includes('extension'))) ||
                                    (event.message && (event.message.includes('MetaMask') || event.message.includes('Failed to connect to MetaMask')))
                                ) {
                                    event.stopImmediatePropagation();
                                }
                            }, true);
                            window.addEventListener('unhandledrejection', (event) => {
                                const reason = event.reason?.message || event.reason || '';
                                if (typeof reason === 'string' && (reason.includes('MetaMask') || reason.includes('extension'))) {
                                    event.stopImmediatePropagation();
                                    event.preventDefault();
                                }
                            }, true);
                        `
                    }}
                />
            </head>
            <body className={inter.className}>{children}</body>
        </html>
    )
}
