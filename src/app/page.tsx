import { CalendarDays } from "lucide-react";
import { ProfileTile } from "@/components/profile/ProfileTile";
import { CalendarHabitsTile } from "@/components/calendar/CalendarHabitsTile";
import { EntertainmentTile } from "@/components/entertainment/EntertainmentTile";
import { NewsTile } from "@/components/news/NewsTile";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <CalendarDays className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h1 className="text-lg font-semibold leading-tight text-slate-900">
              Личный календарь и новости
            </h1>
            <p className="text-xs text-slate-500">
              Персональная панель: профиль, привычки, развлечения и лента
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          <ProfileTile />
          <CalendarHabitsTile />
          <EntertainmentTile className="md:col-span-2 xl:col-span-1" />
          <NewsTile className="md:col-span-2 xl:col-span-3" />
        </div>
      </main>
    </div>
  );
}
