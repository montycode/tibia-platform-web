import Link from 'next/link';
import { API_URL } from '@/lib/utils';
import { Card, Button } from '@/components/ui';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Card className="w-full max-w-md text-center">
        <h1 className="text-2xl font-bold mb-2">Tibia Guild Platform</h1>
        <p className="text-[var(--muted)] mb-8 text-sm">
          Manage your Tibia guild from Discord and the web.
        </p>
        <Link href={`${API_URL}/auth/discord`}>
          <Button className="w-full">Login with Discord</Button>
        </Link>
      </Card>
    </div>
  );
}
