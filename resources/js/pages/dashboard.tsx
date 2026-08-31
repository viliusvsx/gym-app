import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { scheduleIndex } from '@/lib/schedule-routes';
import { dashboard } from '@/routes';
import { index as exercisesIndex } from '@/routes/exercises';
import { index as habitsIndex } from '@/routes/habits';
import { index as metricsIndex } from '@/routes/metrics';
import { index as programsIndex } from '@/routes/programs';
import { index as workoutsIndex } from '@/routes/workouts';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    Dumbbell,
    Flame,
    Library,
    Play,
    Sparkles,
    Target,
    TrendingUp,
} from 'lucide-react';

type VolumePoint = { day: string; volume: number };
type BodyWeightPoint = { date: string; weight_kg: number | null };
type BestLift = {
    exercise: string;
    weight_kg: number;
    reps: number;
    estimated_one_rm: number;
};
type Session = {
    id: number;
    name: string;
    performed_at: string;
    volume: number;
    sets: number;
};
type Reservation = {
    id: number;
    title?: string;
    status: string;
    starts_at?: string;
};
type Habit = {
    id: number;
    name: string;
    current_streak: number;
    longest_streak: number;
};

interface DashboardProps {
    bestLifts: BestLift[];
    volumeByDay: VolumePoint[];
    bodyWeights: BodyWeightPoint[];
    sessionHighlights: Session[];
    upcomingReservations: Reservation[];
    habitStreaks: Habit[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Overview', href: dashboard().url },
];

const modules = [
    {
        title: 'Training',
        description: 'Log sets, reps & RPE',
        href: workoutsIndex(),
        icon: Dumbbell,
        tone: 'bg-violet-500/10 text-violet-600 dark:text-violet-300',
    },
    {
        title: 'Programs',
        description: 'Build your routine',
        href: programsIndex(),
        icon: Library,
        tone: 'bg-blue-500/10 text-blue-600 dark:text-blue-300',
    },
    {
        title: 'Schedule',
        description: 'Plan the week',
        href: scheduleIndex(),
        icon: CalendarDays,
        tone: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
    },
    {
        title: 'Exercises',
        description: 'Browse movements',
        href: exercisesIndex(),
        icon: Target,
        tone: 'bg-orange-500/10 text-orange-600 dark:text-orange-300',
    },
    {
        title: 'Progress',
        description: 'Measure results',
        href: metricsIndex(),
        icon: TrendingUp,
        tone: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-300',
    },
    {
        title: 'Habits',
        description: 'Stay consistent',
        href: habitsIndex(),
        icon: CheckCircle2,
        tone: 'bg-pink-500/10 text-pink-600 dark:text-pink-300',
    },
];

const formatShortDate = (date: Date) =>
    new Intl.DateTimeFormat('en', { weekday: 'short' }).format(date);
const formatSessionDate = (value: string) =>
    new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(
        new Date(value),
    );

export default function Dashboard({
    bestLifts = [],
    volumeByDay = [],
    bodyWeights = [],
    sessionHighlights = [],
    upcomingReservations = [],
    habitStreaks = [],
}: DashboardProps) {
    const { auth } = usePage<SharedData>().props;
    const today = new Date();
    const week = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(today);
        date.setDate(today.getDate() - today.getDay() + 1 + index);
        return date;
    });
    const sessionsThisWeek = sessionHighlights.filter((session) => {
        const difference =
            today.getTime() - new Date(session.performed_at).getTime();
        return difference >= 0 && difference < 7 * 86400000;
    });
    const weeklyVolume = volumeByDay
        .slice(-7)
        .reduce((sum, point) => sum + Number(point.volume), 0);
    const latestWeight = Number(bodyWeights.at(-1)?.weight_kg || 0);
    const activeDays = new Set(
        sessionHighlights.map((session) =>
            new Date(session.performed_at).toDateString(),
        ),
    );
    const nextReservation = upcomingReservations[0];
    const topHabit = habitStreaks.toSorted(
        (a, b) => b.current_streak - a.current_streak,
    )[0];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Command center" />
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 lg:p-8">
                <section className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-slate-950 px-6 py-7 text-white shadow-2xl shadow-violet-950/15 sm:px-8 sm:py-9">
                    <div className="absolute -top-28 -right-20 size-80 rounded-full bg-violet-500/25 blur-3xl" />
                    <div className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-cyan-400/10 blur-3xl" />
                    <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl space-y-3">
                            <Badge className="border-white/10 bg-white/10 text-violet-100 hover:bg-white/10">
                                <Sparkles className="size-3" /> Training command
                                center
                            </Badge>
                            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Ready to move, {auth.user.name.split(' ')[0]}?
                            </h1>
                            <p className="max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                                Your whole training week in one place. Follow
                                the plan, record every set, and let consistency
                                do the work.
                            </p>
                        </div>
                        <Button
                            asChild
                            size="lg"
                            className="w-fit bg-violet-500 text-white hover:bg-violet-400"
                        >
                            <Link href={workoutsIndex()}>
                                <Play className="fill-current" /> Start workout
                            </Link>
                        </Button>
                    </div>
                </section>

                <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <Metric
                        icon={Dumbbell}
                        label="Sessions this week"
                        value={`${sessionsThisWeek.length} / 4`}
                        detail={`${Math.round((sessionsThisWeek.length / 4) * 100)}% of target`}
                    />
                    <Metric
                        icon={Activity}
                        label="Weekly volume"
                        value={`${Math.round(weeklyVolume).toLocaleString()} kg`}
                        detail="Total load moved"
                    />
                    <Metric
                        icon={Flame}
                        label="Best habit streak"
                        value={`${topHabit?.current_streak ?? 0} days`}
                        detail={topHabit?.name ?? 'Create your first habit'}
                    />
                    <Metric
                        icon={TrendingUp}
                        label="Latest weight"
                        value={
                            latestWeight
                                ? `${latestWeight.toFixed(1)} kg`
                                : 'Not logged'
                        }
                        detail={
                            bestLifts[0]
                                ? `Top lift: ${bestLifts[0].exercise}`
                                : 'Add a progress check-in'
                        }
                    />
                </section>

                <section className="grid gap-6 xl:grid-cols-[1.45fr_0.75fr]">
                    <Card className="overflow-hidden border-border/70 shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/20">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.18em] text-violet-500 uppercase">
                                    This week
                                </p>
                                <CardTitle className="mt-1">
                                    Training calendar
                                </CardTitle>
                            </div>
                            <Button asChild variant="ghost" size="sm">
                                <Link href={scheduleIndex()}>
                                    Full schedule <ArrowRight />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="p-5">
                            <div className="grid grid-cols-7 gap-2">
                                {week.map((date) => {
                                    const completed = activeDays.has(
                                        date.toDateString(),
                                    );
                                    const isToday =
                                        date.toDateString() ===
                                        today.toDateString();
                                    return (
                                        <div
                                            key={date.toISOString()}
                                            className={`flex min-h-24 flex-col items-center justify-between rounded-2xl border p-2.5 ${isToday ? 'border-violet-500 bg-violet-500/5' : 'border-border/70 bg-muted/20'}`}
                                        >
                                            <span className="text-[11px] font-medium text-muted-foreground uppercase">
                                                {formatShortDate(date)}
                                            </span>
                                            <span
                                                className={`flex size-9 items-center justify-center rounded-full text-sm font-semibold ${isToday ? 'bg-violet-500 text-white' : ''}`}
                                            >
                                                {date.getDate()}
                                            </span>
                                            <span
                                                className={`size-2 rounded-full ${completed ? 'bg-emerald-500' : 'bg-border'}`}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="mt-5 flex items-center justify-between rounded-2xl bg-slate-950 p-4 text-white">
                                <div>
                                    <p className="text-xs text-slate-400">
                                        Up next
                                    </p>
                                    <p className="mt-1 font-semibold">
                                        {nextReservation?.title ??
                                            'Upper body strength'}
                                    </p>
                                    <p className="text-xs text-slate-400">
                                        {nextReservation?.starts_at
                                            ? formatSessionDate(
                                                  nextReservation.starts_at,
                                              )
                                            : 'Today · 45–60 min'}{' '}
                                        · 4 exercises
                                    </p>
                                </div>
                                <Button
                                    asChild
                                    size="sm"
                                    className="bg-white text-slate-950 hover:bg-slate-200"
                                >
                                    <Link href={workoutsIndex()}>
                                        View plan
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border/70 shadow-sm">
                        <CardHeader>
                            <p className="text-xs font-semibold tracking-[0.18em] text-violet-500 uppercase">
                                Recent work
                            </p>
                            <CardTitle>Workout history</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3">
                            {sessionHighlights.length === 0 && (
                                <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                                    Your completed workouts will appear here.
                                </div>
                            )}
                            {sessionHighlights.slice(0, 4).map((session) => (
                                <div
                                    key={session.id}
                                    className="flex items-center gap-3 rounded-2xl border border-border/70 p-3"
                                >
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500">
                                        <Dumbbell className="size-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold">
                                            {session.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {formatSessionDate(
                                                session.performed_at,
                                            )}{' '}
                                            · {session.sets} sets
                                        </p>
                                    </div>
                                    <span className="text-xs font-medium">
                                        {Math.round(
                                            Number(session.volume),
                                        ).toLocaleString()}{' '}
                                        kg
                                    </span>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </section>

                <section>
                    <div className="mb-3 flex items-end justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.18em] text-violet-500 uppercase">
                                Your workspace
                            </p>
                            <h2 className="mt-1 text-xl font-semibold">
                                Everything you need to progress
                            </h2>
                        </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                        {modules.map((module) => (
                            <Link
                                key={module.title}
                                href={module.href}
                                prefetch
                                className="group rounded-2xl border border-border/70 bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-500/40 hover:shadow-md"
                            >
                                <div
                                    className={`mb-4 flex size-10 items-center justify-center rounded-xl ${module.tone}`}
                                >
                                    <module.icon className="size-5" />
                                </div>
                                <p className="font-semibold">{module.title}</p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {module.description}
                                </p>
                            </Link>
                        ))}
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}

function Metric({
    icon: Icon,
    label,
    value,
    detail,
}: {
    icon: typeof Dumbbell;
    label: string;
    value: string;
    detail: string;
}) {
    return (
        <Card className="border-border/70 shadow-sm">
            <CardContent className="flex items-start gap-3 p-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500">
                    <Icon className="size-5" />
                </div>
                <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="mt-1 text-xl font-semibold tracking-tight">
                        {value}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                        {detail}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
