import { fetchHealth, fetchWordOfDay } from "@/lib/api";
import { HomeDashboard } from "@/components/HomeDashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [health, wotdEn, wotdZh] = await Promise.all([
    fetchHealth(),
    fetchWordOfDay("en"),
    fetchWordOfDay("zh"),
  ]);

  return <HomeDashboard health={health} wotdEn={wotdEn} wotdZh={wotdZh} />;
}
